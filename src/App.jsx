import React, { useState } from "react";
import { Segmented } from "antd";
import CalendarHome from "./components/finance/CalendarHome";
import PreAnnouncement from "./components/finance/PreAnnouncement";
import PostAnnouncement from "./components/finance/PostAnnouncement";
import MonthlyCalendar from "./components/finance/MonthlyCalendar";
import { SCREENS, createInitialNavState, openHome, openAnalysis, goBack } from "./navigation";

const homePages = [
  { id: SCREENS.HOME_REGULAR, label: "常规版" },
  { id: SCREENS.HOME_HOLIDAY, label: "节假日版" },
];

export default function App() {
  const [navState, setNavState] = useState(createInitialNavState);
  const isHome = navState.screen === SCREENS.HOME_REGULAR || navState.screen === SCREENS.HOME_HOLIDAY;

  const renderScreen = () => {
    switch (navState.screen) {
      case SCREENS.HOME_REGULAR: return <CalendarHome scrollTarget={navState.scrollTarget} onOpenAnalysis={(es) => setNavState(openAnalysis(SCREENS.HOME_REGULAR, es))} />;
      case SCREENS.HOME_HOLIDAY: return <MonthlyCalendar scrollTarget={navState.scrollTarget} onOpenAnalysis={(es) => setNavState(openAnalysis(SCREENS.HOME_HOLIDAY, es))} />;
      case SCREENS.ANALYSIS_PRE: return <PreAnnouncement onBack={() => setNavState(goBack(navState))} />;
      case SCREENS.ANALYSIS_POST: return <PostAnnouncement onBack={() => setNavState(goBack(navState))} />;
      default: return null;
    }
  };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#fff", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: "100%", maxWidth: 480, minHeight: "100vh", background: "#fff" }}>
        {renderScreen()}
      </div>
      {isHome && (
        <Segmented
          block={false} size="middle"
          value={navState.screen}
          onChange={(v) => setNavState(openHome(v))}
          options={homePages.map((p) => ({ label: p.label, value: p.id }))}
          style={{ marginTop: 20, marginBottom: 40, padding: 4 }}
        />
      )}
    </div>
  );
}
