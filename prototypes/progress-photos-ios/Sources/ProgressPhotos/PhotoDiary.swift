import CryptoKit
import Foundation
import Security
import UniformTypeIdentifiers

public enum DiaryError: Error {
    case invalidDate, invalidPhoto, tooLarge, full, unavailableKey, corruptRecord, protection
    case keychain(OSStatus)
}

public struct DiaryPhoto {
    public let day: String
    public let jpeg: Data
}

/// Pass a stable, verified local owner ID for the lifetime of this store.
public final class PhotoDiary {
    private static let queue = DispatchQueue(label: "com.fitflow.app.progress-photos.io")
    private let owner: UUID
    private let directory: URL
    private let quota: Int
    private let key: (UUID, Bool) throws -> SymmetricKey
    private let readProtection: (URL) throws -> String?
    private let fm = FileManager.default
    private static let version: UInt8 = 1

    public convenience init(owner: UUID) throws {
        let support = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                                  appropriateFor: nil, create: true)
        self.init(root: support.appendingPathComponent("private-progress-photos"), owner: owner,
                  quota: 128 * 1024 * 1024, key: DiaryKey.load)
    }

    init(root: URL, owner: UUID, quota: Int,
         readProtection: @escaping (URL) throws -> String? = PhotoDiary.fileProtection,
         key: @escaping (UUID, Bool) throws -> SymmetricKey) {
        self.owner = owner
        self.directory = root.appendingPathComponent(owner.uuidString, isDirectory: true)
        self.quota = quota
        self.readProtection = readProtection
        self.key = key
    }

    /// The caller supplies the one item returned by the system image picker.
    public func importSelection(_ provider: NSItemProvider, day: String) async throws -> UUID {
        guard let type = provider.registeredTypeIdentifiers.first(where: {
            UTType($0)?.conforms(to: .image) == true
        }) else { throw DiaryError.invalidPhoto }
        let bytes: Data = try await withCheckedThrowingContinuation { continuation in
            _ = provider.loadFileRepresentation(forTypeIdentifier: type) { url, error in
                do {
                    if let error { throw error }
                    guard let url else { throw DiaryError.invalidPhoto }
                    // The item provider owns the URL until this callback returns.
                    continuation.resume(returning: try PhotoImport.boundedRead(url, limit: PhotoImport.maxInput))
                } catch { continuation.resume(throwing: error) }
            }
        }
        try Task.checkCancellation()
        return try await importPhoto(bytes, day: day)
    }

    func importPhoto(_ bytes: Data, day: String) async throws -> UUID {
        try await perform {
            guard Self.validDay(day) else { throw DiaryError.invalidDate }
            let jpeg = try PhotoImport.jpeg(from: bytes)
            let entries = try self.recover()
            let key = try self.key(self.owner, entries.isEmpty)
            let id = UUID()
            let clear = Data(day.utf8) + jpeg
            let sealed = try AES.GCM.seal(clear, using: key, authenticating: self.context(id))
            guard let combined = sealed.combined else { throw DiaryError.corruptRecord }
            let record = Data([Self.version]) + combined
            var free = self.quota - record.count
            guard free >= 0 else { throw DiaryError.full }
            for entry in entries {
                guard let size = try entry.resourceValues(forKeys: [.fileSizeKey]).fileSize,
                      size <= free else { throw DiaryError.full }
                free -= size
            }
            let staging = self.directory.appendingPathComponent(id.uuidString + ".partial")
            let final = self.recordURL(id)
            defer { try? self.fm.removeItem(at: staging) }
            try record.write(to: staging, options: [.withoutOverwriting, .completeFileProtection])
            try self.protect(staging)
            let verified = try self.open(staging, id: id, key: key)
            guard verified.day == day, verified.jpeg == jpeg else { throw DiaryError.corruptRecord }
            try self.fm.moveItem(at: staging, to: final)
            do { try self.protect(final) }
            catch { try self.fm.removeItem(at: final); throw error }
            return id
        }
    }

    public func recordIDs() async throws -> [UUID] {
        try await perform {
            try self.recover().compactMap { UUID(uuidString: $0.deletingPathExtension().lastPathComponent) }
        }
    }

    public func read(_ id: UUID) async throws -> DiaryPhoto {
        try await perform {
            _ = try self.recover()
            return try self.open(self.recordURL(id), id: id, key: self.key(self.owner, false))
        }
    }

    private func perform<T>(_ action: @escaping () throws -> T) async throws -> T {
        try await withCheckedThrowingContinuation { continuation in
            Self.queue.async { continuation.resume(with: Result(catching: action)) }
        }
    }

    private func recover() throws -> [URL] {
        let protection = [FileAttributeKey.protectionKey: FileProtectionType.complete]
        let root = directory.deletingLastPathComponent()
        try fm.createDirectory(at: root, withIntermediateDirectories: true, attributes: protection)
        try protect(root)
        try fm.createDirectory(at: directory, withIntermediateDirectories: true, attributes: protection)
        try protect(directory)
        let files = try fm.contentsOfDirectory(at: directory, includingPropertiesForKeys: [.fileSizeKey])
        for file in files where file.pathExtension == "partial" { try fm.removeItem(at: file) }
        return files.filter { $0.pathExtension == "photo" }
    }

    private func protect(_ url: URL) throws {
        var url = url
        try fm.setAttributes([.protectionKey: FileProtectionType.complete], ofItemAtPath: url.path)
        var flags = URLResourceValues()
        flags.isExcludedFromBackup = true
        try url.setResourceValues(flags)
        let checked = URL(fileURLWithPath: url.path)
        guard try checked.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup == true,
              try readProtection(checked) == FileProtectionType.complete.rawValue
        else { throw DiaryError.protection }
    }

    static func fileProtection(_ url: URL) throws -> String? {
        let value = try FileManager.default.attributesOfItem(atPath: url.path)[.protectionKey]
        return (value as? FileProtectionType)?.rawValue ?? (value as? String)
    }

    private func recordURL(_ id: UUID) -> URL {
        directory.appendingPathComponent(id.uuidString + ".photo")
    }

    private func context(_ id: UUID) -> Data {
        Data(("CRESUM/progress-photo/v1/" + owner.uuidString + "/" + id.uuidString).utf8)
    }

    private func open(_ url: URL, id: UUID, key: SymmetricKey) throws -> DiaryPhoto {
        let bytes = try PhotoImport.boundedRead(url, limit: PhotoImport.maxJPEG + 39)
        guard bytes.first == Self.version else { throw DiaryError.corruptRecord }
        let box = try AES.GCM.SealedBox(combined: bytes.dropFirst())
        let clear = try AES.GCM.open(box, using: key, authenticating: context(id))
        guard clear.count > 10, let day = String(bytes: clear.prefix(10), encoding: .utf8),
              Self.validDay(day) else { throw DiaryError.corruptRecord }
        return DiaryPhoto(day: day, jpeg: Data(clear.dropFirst(10)))
    }

    private static func validDay(_ day: String) -> Bool {
        let parts = day.split(separator: "-", omittingEmptySubsequences: false)
        guard parts.map({ $0.utf8.count }) == [4, 2, 2],
              parts.allSatisfy({ $0.utf8.allSatisfy { (48...57).contains($0) } }),
              let year = Int(parts[0]), year > 0, let month = Int(parts[1]), let date = Int(parts[2]),
              (1...12).contains(month) else { return false }
        let leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)
        let days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
        return (1...days[month - 1]).contains(date)
    }
}
