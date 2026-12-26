import UIKit
import Lynx

class ViewController: UIViewController {
    private var lynxView: LynxView?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 25/255, green: 27/255, blue: 39/255, alpha: 1.0)

        let lv = LynxView { builder in
            builder.config = LynxConfig(provider: TemplateProvider())
            builder.screenSize = self.view.bounds.size
            builder.fontScale = 1.0
        }
        lv.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(lv)

        NSLayoutConstraint.activate([
            lv.topAnchor.constraint(equalTo: view.topAnchor),
            lv.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            lv.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            lv.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
        ])

        lynxView = lv
        lv.loadTemplate(fromURL: "main.lynx.bundle", initData: nil)
    }

    override var preferredStatusBarStyle: UIStatusBarStyle {
        return .lightContent
    }
}
