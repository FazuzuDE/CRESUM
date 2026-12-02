import XCTest
import CoreGraphics
import CryptoKit
import ImageIO
import UniformTypeIdentifiers
@testable import ProgressPhotos

final class ImportTests: XCTestCase {
    private let owner = UUID()
    private let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    private let day = "2024-02-29"

    override func tearDownWithError() throws {
        if FileManager.default.fileExists(atPath: root.path) {
            try FileManager.default.removeItem(at: root)
        }
    }

    private func fixture() throws -> Data {
        let context = try XCTUnwrap(CGContext(data: nil, width: 64, height: 32, bitsPerComponent: 8,
                                              bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                                              bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue))
        context.setFillColor(red: 1, green: 0.25, blue: 0, alpha: 1)
        context.fill(CGRect(x: 0, y: 0, width: 64, height: 32))
        let output = NSMutableData()
        let dest = try XCTUnwrap(CGImageDestinationCreateWithData(output, UTType.jpeg.identifier as CFString, 1, nil))
        let tags: [CFString: Any] = [
            kCGImagePropertyOrientation: 6,
            kCGImageDestinationEmbedThumbnail: true,
            kCGImagePropertyExifDictionary: [kCGImagePropertyExifDateTimeOriginal: "2001:02:03 04:05:06"],
            kCGImagePropertyGPSDictionary: [kCGImagePropertyGPSLatitude: 52.0, kCGImagePropertyGPSLatitudeRef: "N"],
            kCGImagePropertyTIFFDictionary: [kCGImagePropertyTIFFArtist: "CRESUM_SYNTHETIC_AUTHOR"],
            kCGImagePropertyIPTCDictionary: [kCGImagePropertyIPTCCaptionAbstract: "CRESUM_SYNTHETIC_CAPTION"]
        ]
        CGImageDestinationAddImage(dest, try XCTUnwrap(context.makeImage()), tags as CFDictionary)
        XCTAssertTrue(CGImageDestinationFinalize(dest))
        // Include an independent XMP packet as well as the Image I/O-generated tags.
        let xmp = Data(("http://ns.adobe.com/xap/1.0/\0" +
            #"<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmp:Label="CRESUM_SYNTHETIC_XMP"/></rdf:RDF></x:xmpmeta>"#).utf8)
        let length = xmp.count + 2
        let image = output as Data
        return Data(image.prefix(2)) + Data([0xff, 0xe1, UInt8(length >> 8), UInt8(length & 255)]) +
            xmp + Data(image.dropFirst(2))
    }

    private func properties(_ bytes: Data) throws -> [CFString: Any] {
        let image = try XCTUnwrap(CGImageSourceCreateWithData(bytes as CFData, nil))
        return try XCTUnwrap(CGImageSourceCopyPropertiesAtIndex(image, 0, nil) as? [CFString: Any])
    }

    private func testProtection(_ url: URL) throws -> String? {
        #if targetEnvironment(simulator)
        // The simulator has no device Data Protection keybag.
        return FileProtectionType.complete.rawValue
        #else
        return try PhotoDiary.fileProtection(url)
        #endif
    }

    private func store(key: SymmetricKey, quota: Int = 128 * 1024 * 1024) -> PhotoDiary {
        PhotoDiary(root: root, owner: owner, quota: quota, readProtection: testProtection) { _, _ in key }
    }

    private func record(_ id: UUID) -> URL {
        root.appendingPathComponent(owner.uuidString).appendingPathComponent(id.uuidString + ".photo")
    }

    func testSelectedFileIsSanitizedOrientedAndEncryptedAfterReopen() async throws {
        let raw = try fixture()
        let input = try properties(raw)
        XCTAssertNotNil(input[kCGImagePropertyGPSDictionary])
        XCTAssertEqual(input[kCGImagePropertyOrientation] as? Int, 6)
        XCTAssertNotNil(raw.range(of: Data("2001:02:03 04:05:06".utf8)))
        XCTAssertNotNil(raw.range(of: Data("CRESUM_SYNTHETIC_XMP".utf8)))
        let source = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".jpg")
        try raw.write(to: source)
        defer { try? FileManager.default.removeItem(at: source) }
        let provider = NSItemProvider()
        provider.registerFileRepresentation(forTypeIdentifier: UTType.jpeg.identifier, fileOptions: [], visibility: .all) { reply in
            reply(source, false, nil)
            return nil
        }
        let key = SymmetricKey(size: .bits256)
        let id = try await store(key: key).importSelection(provider, day: day)
        let fresh = store(key: key)
        let ids = try await fresh.recordIDs()
        XCTAssertEqual(ids, [id])
        let reopened = try await fresh.read(id)
        let output = try properties(reopened.jpeg)
        XCTAssertEqual(reopened.day, day)
        XCTAssertEqual(output[kCGImagePropertyPixelWidth] as? Int, 32)
        XCTAssertEqual(output[kCGImagePropertyPixelHeight] as? Int, 64)
        XCTAssertNil(output[kCGImagePropertyGPSDictionary])
        XCTAssertNil(output[kCGImagePropertyIPTCDictionary])
        XCTAssertNil(reopened.jpeg.range(of: Data("2001:02:03 04:05:06".utf8)))
        XCTAssertNil(reopened.jpeg.range(of: Data("CRESUM_SYNTHETIC_XMP".utf8)))
        // Image I/O may synthesize a thumbnail even without an embedded one.
        // Look in the encoded bytes for EXIF/JFXX containers and nested JPEGs.
        for signature in ["Exif\0\0", "JFXX\0", "http://ns.adobe.com/xap/1.0/"] {
            XCTAssertNil(reopened.jpeg.range(of: Data(signature.utf8)))
        }
        XCTAssertNil(reopened.jpeg.dropFirst(2).range(of: Data([0xff, 0xd8])))
        if let jfif = reopened.jpeg.range(of: Data("JFIF\0".utf8)) {
            XCTAssertEqual(Array(reopened.jpeg.dropFirst(jfif.upperBound + 7).prefix(2)), [0, 0])
        }
        XCTAssertNil(reopened.jpeg.range(of: Data("CRESUM_SYNTHETIC_AUTHOR".utf8)))
        XCTAssertNil(reopened.jpeg.range(of: Data("CRESUM_SYNTHETIC_CAPTION".utf8)))
        let stored = try Data(contentsOf: record(id))
        XCTAssertNil(stored.range(of: reopened.jpeg))
        XCTAssertNil(stored.range(of: Data(day.utf8)))
        XCTAssertEqual(try record(id).resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup, true)
    }

    func testCorruptionAndRenamingCannotAuthenticate() async throws {
        let diary = store(key: SymmetricKey(size: .bits256))
        let id = try await diary.importPhoto(fixture(), day: day)
        let fake = UUID()
        try FileManager.default.copyItem(at: record(id), to: record(fake))
        do { _ = try await diary.read(fake); XCTFail("Accepted another record ID") } catch { }
        var damaged = try Data(contentsOf: record(id))
        damaged[damaged.count - 1] ^= 1
        try damaged.write(to: record(id))
        do { _ = try await diary.read(id); XCTFail("Accepted damaged ciphertext") } catch { }
    }

    func testUnverifiedFileProtectionPreventsPublishingPhoto() async throws {
        let key = SymmetricKey(size: .bits256)
        let diary = PhotoDiary(root: root, owner: owner, quota: 10000, readProtection: { url in
            // Inject a failed readback after writing the ciphertext to staging.
            return url.pathExtension == "partial" ? nil : FileProtectionType.complete.rawValue
        }) { _, _ in key }
        do { _ = try await diary.importPhoto(fixture(), day: day); XCTFail("Published without protection") }
        catch DiaryError.protection { }
        let files = try FileManager.default.contentsOfDirectory(atPath: root.appendingPathComponent(owner.uuidString).path)
        XCTAssertTrue(files.isEmpty)
    }

    func testMissingKeyQuotaAndRecoveryPreserveCommittedPhoto() async throws {
        let raw = try fixture()
        let key = SymmetricKey(size: .bits256)
        let diary = store(key: key)
        let id = try await diary.importPhoto(raw, day: day)
        let saved = try Data(contentsOf: record(id))
        let partial = record(id).deletingPathExtension().appendingPathExtension("partial")
        try saved.write(to: partial)
        let missing = PhotoDiary(root: root, owner: owner, quota: 10000, readProtection: testProtection) { _, canCreate in
            XCTAssertFalse(canCreate)
            throw DiaryError.unavailableKey
        }
        do { _ = try await missing.importPhoto(raw, day: day); XCTFail("Replaced missing key") }
        catch DiaryError.unavailableKey { }
        do { _ = try await store(key: key, quota: saved.count).importPhoto(raw, day: day); XCTFail("Exceeded quota") }
        catch DiaryError.full { }
        do { _ = try await diary.importPhoto(raw, day: "2025-02-29"); XCTFail("Accepted invalid date") }
        catch DiaryError.invalidDate { }
        do { _ = try await diary.importPhoto(Data([0]), day: day); XCTFail("Accepted invalid image") }
        catch DiaryError.invalidPhoto { }
        XCTAssertFalse(FileManager.default.fileExists(atPath: partial.path))
        XCTAssertEqual(try Data(contentsOf: record(id)), saved)
        let files = try FileManager.default.contentsOfDirectory(atPath: record(id).deletingLastPathComponent().path)
        XCTAssertEqual(files, [id.uuidString + ".photo"])
    }
}
