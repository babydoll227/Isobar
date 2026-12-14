import WidgetKit
import SwiftUI

struct PressureEntry: TimelineEntry {
    let date: Date
    let pressure: String
    let unit: String
    let change: String
    let trend: String
    let place: String
}

struct Provider: TimelineProvider {
    static let appGroup = "group.com.gwynnllc.isobar"

    func read() -> PressureEntry {
        let d = UserDefaults(suiteName: Provider.appGroup)?.dictionary(forKey: "latest") ?? [:]
        return PressureEntry(
            date: Date(),
            pressure: d["pressure"] as? String ?? "--",
            unit: d["unit"] as? String ?? "inHg",
            change: d["change"] as? String ?? "",
            trend: d["trend"] as? String ?? "steady",
            place: d["place"] as? String ?? "Open Isobar"
        )
    }
    func placeholder(in context: Context) -> PressureEntry {
        PressureEntry(date: Date(), pressure: "29.92", unit: "inHg", change: "+0.04", trend: "rising", place: "Denver")
    }
    func getSnapshot(in context: Context, completion: @escaping (PressureEntry) -> Void) {
        completion(context.isPreview ? placeholder(in: context) : read())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PressureEntry>) -> Void) {
        // The app refreshes the widget whenever it loads new data; check again in 30 min.
        completion(Timeline(entries: [read()], policy: .after(Date().addingTimeInterval(1800))))
    }
}

struct IsobarWidgetView: View {
    var entry: PressureEntry
    var trendColor: Color {
        entry.trend == "rising" ? Color(red: 0.50, green: 0.86, blue: 0.59) :
        entry.trend == "falling" ? Color(red: 0.95, green: 0.73, blue: 0.30) : .gray
    }
    var arrow: String { entry.trend == "rising" ? "arrow.up.right" : entry.trend == "falling" ? "arrow.down.right" : "arrow.right" }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(entry.place).font(.caption).foregroundColor(.gray).lineLimit(1)
            Spacer()
            Text(entry.pressure).font(.system(size: 34, weight: .bold, design: .rounded)).foregroundColor(.white)
            Text(entry.unit).font(.caption2).foregroundColor(.gray)
            HStack(spacing: 4) {
                Image(systemName: arrow)
                Text("\(entry.change) 3 hr")
            }.font(.caption.bold()).foregroundColor(trendColor)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .widgetBackground(Color(red: 0.03, green: 0.07, blue: 0.09))
    }
}

extension View {
    @ViewBuilder func widgetBackground(_ color: Color) -> some View {
        if #available(iOS 17.0, *) {
            containerBackground(color, for: .widget)
        } else {
            padding().background(color)
        }
    }
}

@main
struct IsobarWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "IsobarWidget", provider: Provider()) { entry in
            IsobarWidgetView(entry: entry)
        }
        .configurationDisplayName("Pressure")
        .description("Current pressure and its 3-hour trend.")
        .supportedFamilies([.systemSmall])
    }
}
