import CryptoKit
import Foundation
import Security

struct DiaryKey {
    static func load(owner: UUID, allowCreation: Bool) throws -> SymmetricKey {
        let query: [CFString: Any] = [
            kSecClass: kSecClassGenericPassword,
            kSecAttrService: "com.fitflow.app.private-progress-photos.v1",
            kSecAttrAccount: owner.uuidString,
            kSecAttrSynchronizable: false
        ]
        var read = query
        read[kSecReturnData] = true
        var item: CFTypeRef?
        let status = SecItemCopyMatching(read as CFDictionary, &item)
        if status == errSecSuccess {
            guard let bytes = item as? Data, bytes.count == 32 else { throw DiaryError.unavailableKey }
            return SymmetricKey(data: bytes)
        }
        guard status == errSecItemNotFound else { throw DiaryError.keychain(status) }
        guard allowCreation else { throw DiaryError.unavailableKey }
        let key = SymmetricKey(size: .bits256)
        var insert = query
        insert[kSecAttrAccessible] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        insert[kSecValueData] = key.withUnsafeBytes { Data($0) }
        let inserted = SecItemAdd(insert as CFDictionary, nil)
        if inserted == errSecDuplicateItem { return try load(owner: owner, allowCreation: false) }
        guard inserted == errSecSuccess else { throw DiaryError.keychain(inserted) }
        return key
    }
}
