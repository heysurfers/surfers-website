import SwiftUI
import XCTest
@testable import Surfers

/// The website’s iPhone screens, drawn by the iPhone app from the website’s made-up crew (see phone.mjs).
@MainActor
final class SiteShotsTests: XCTestCase {
    func testSiteShots() async throws {
        let env = ProcessInfo.processInfo.environment
        guard let dir = env["SURFERS_SHOTS"], !dir.isEmpty, let file = env["SURFERS_STATE"] else { return }
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.first as? UIWindowScene)
        let snap = try JSONDecoder().decode(Snapshot.self, from: Data(contentsOf: URL(fileURLWithPath: file)))
        let trip = try XCTUnwrap(snap.projects.first { $0.name == "Lisbon trip" }?.id)
        let keep = UserDefaults.standard
        defer { keep.removeObject(forKey: "surfers-space") }
        for style in [UIUserInterfaceStyle.light, .dark] {
            for name in ["crews", "projects", "chat"] {
                keep.set(name == "projects" ? "projects" : "crews", forKey: "surfers-space")
                let store = AppStore()
                store.preview(snap)
                store.setReachForTests(.live)
                let w = UIWindow(windowScene: scene)
                w.frame = scene.screen.bounds
                w.overrideUserInterfaceStyle = style
                w.rootViewController = name == "chat"
                    ? UIHostingController(rootView: AnyView(NavigationStack { ProjectView(id: trip) }.environment(store)))
                    : UIHostingController(rootView: AnyView(HomeView().environment(store)))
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
