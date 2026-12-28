import SwiftUI
import XCTest
@testable import Surfers

/// The website’s iPhone screens, drawn by the iPhone app from the website’s made-up crew (see phone.mjs): the crew's
/// list, and the Lisbon chat.
@MainActor
final class SiteShotsTests: XCTestCase {
    func testSiteShots() async throws {
        let env = ProcessInfo.processInfo.environment
        guard let dir = env["SURFERS_SHOTS"], !dir.isEmpty, let file = env["SURFERS_STATE"] else { return }
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        let snap = try JSONDecoder().decode(Snapshot.self, from: Data(contentsOf: URL(fileURLWithPath: file)))
        let id = { (name: String) in try XCTUnwrap(snap.projects.first { $0.name == name }?.id) }
        let (trip, money) = (try id("Lisbon trip"), try id("Money"))
        for style in [UIUserInterfaceStyle.light, .dark] {
            for name in ["list", "chat"] {
                let store = AppStore()
                store.preview(snap)
                store.setReachForTests(.live)
                let w = UIWindow(windowScene: scene)
                w.frame = scene.screen.bounds
                w.overrideUserInterfaceStyle = style
                w.rootViewController = UIHostingController(rootView: HomeView(side: Side(recent: [name == "list" ? money : trip], open: name == "list")).environment(store).tint(Theme.ink))
                w.makeKeyAndVisible()
                try await Task.sleep(for: .seconds(2.5))
                let ready = URL(fileURLWithPath: dir).appendingPathComponent("\(name)-\(style == .dark ? "dark" : "light").ready")
                try? Data().write(to: ready)
                try await Task.sleep(for: .seconds(3))
                try? FileManager.default.removeItem(at: ready)
                w.isHidden = true
            }
        }
    }
}
