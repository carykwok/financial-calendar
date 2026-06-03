export const SCREENS = {
  HOME_REGULAR: "home-regular",
  HOME_HOLIDAY: "home-holiday",
  ANALYSIS_PRE: "analysis-pre",
  ANALYSIS_POST: "analysis-post",
};

export const EVENT_STATES = {
  PRE: "pre",
  POST: "post",
};

export function createInitialNavState() {
  return {
    screen: SCREENS.HOME_REGULAR,
    returnScreen: SCREENS.HOME_REGULAR,
    scrollTarget: null,
  };
}

export function openHome(screen) {
  return {
    screen,
    returnScreen: screen,
    scrollTarget: null,
  };
}

export function openAnalysis(fromScreen, eventState) {
  return {
    screen: eventState === EVENT_STATES.POST ? SCREENS.ANALYSIS_POST : SCREENS.ANALYSIS_PRE,
    returnScreen: fromScreen,
    scrollTarget: null,
  };
}

export function goBack(navState) {
  return {
    screen: navState.returnScreen,
    returnScreen: navState.returnScreen,
    scrollTarget: "core-event",
  };
}
