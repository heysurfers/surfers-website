import SwiftUI
import XCTest
@testable import Surfers

/// The website’s iPhone screen, drawn by the iPhone app from the website’s made-up crew (see phone.mjs): the Lisbon chat.
@MainActor
final class SiteShotsTests: XCTestCase {
    func testSiteShots() async throws {
        let env = ProcessInfo.processInfo.environment
        guard let dir = env["SURFERS_SHOTS"], !dir.isEmpty, let file = env["SURFERS_STATE"] else { return }
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        let snap = try JSONDecoder().decode(Snapshot.self, from: Data(contentsOf: URL(fileURLWithPath: file)))
        let trip = try XCTUnwrap(snap.projects.first { $0.name == "Lisbon trip" }?.id)
        for style in [UIUserInterfaceStyle.light, .dark] {
            let store = AppStore()
            store.preview(snap)
            store.setReachForTests(.live)
            let w = UIWindow(windowScene: scene)
            w.frame = scene.screen.bounds
            w.overrideUserInterfaceStyle = style
            w.rootViewController = UIHostingController(rootView: HomeView(side: Side(recent: [trip], open: false)).environment(store).tint(Theme.ink))
            w.makeKeyAndVisible()
            try await Task.sleep(for: .seconds(2.5))
            let ready = URL(fileURLWithPath: dir).appendingPathComponent("answered-\(style == .dark ? "dark" : "light").ready")
            try? Data().write(to: ready)
            try await Task.sleep(for: .seconds(3))
            try? FileManager.default.removeItem(at: ready)
            w.isHidden = true
        }
    }
}
