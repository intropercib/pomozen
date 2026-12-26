import Foundation

@objc(StorageModule)
class StorageModule: NSObject {
    private let prefix = "pomozen:"

    @objc func getItem(_ key: String) -> String? {
        return UserDefaults.standard.string(forKey: prefix + key)
    }

    @objc func setItem(_ key: String, value: String) {
        UserDefaults.standard.set(value, forKey: prefix + key)
    }

    @objc func removeItem(_ key: String) {
        UserDefaults.standard.removeObject(forKey: prefix + key)
    }
}
