import Foundation
import Lynx

class TemplateProvider: NSObject, LynxTemplateProvider {
    func loadTemplate(withUrl url: String!, onComplete callback: LynxTemplateLoadBlock!) {
        let cleanName = (url as NSString).lastPathComponent
        let name = (cleanName as NSString).deletingPathExtension
        let ext = (cleanName as NSString).pathExtension

        guard let fileURL = Bundle.main.url(forResource: name, withExtension: ext),
              let data = try? Data(contentsOf: fileURL) else {
            let err = NSError(
                domain: "com.pomozen.app",
                code: 404,
                userInfo: [NSLocalizedDescriptionKey: "Bundle not found: \(url ?? "")"]
            )
            callback?(nil, err)
            return
        }
        callback?(data, nil)
    }
}
