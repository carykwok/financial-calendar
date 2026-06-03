import test from "node:test";
import assert from "node:assert/strict";
import {
  SCREENS,
  EVENT_STATES,
  createInitialNavState,
  openHome,
  openAnalysis,
  goBack,
} from "./navigation.js";

test("initial state lands on regular home", () => {
  assert.deepEqual(createInitialNavState(), {
    screen: SCREENS.HOME_REGULAR,
    returnScreen: SCREENS.HOME_REGULAR,
    scrollTarget: null,
  });
});

test("opening pre-analysis from regular home preserves regular home as back target", () => {
  const navState = openAnalysis(SCREENS.HOME_REGULAR, EVENT_STATES.PRE);
  assert.deepEqual(navState, {
    screen: SCREENS.ANALYSIS_PRE,
    returnScreen: SCREENS.HOME_REGULAR,
    scrollTarget: null,
  });
  assert.deepEqual(goBack(navState), {
    screen: SCREENS.HOME_REGULAR,
    returnScreen: SCREENS.HOME_REGULAR,
    scrollTarget: "core-event",
  });
});

test("opening post-analysis from holiday home preserves holiday home as back target", () => {
  const navState = openAnalysis(SCREENS.HOME_HOLIDAY, EVENT_STATES.POST);
  assert.deepEqual(navState, {
    screen: SCREENS.ANALYSIS_POST,
    returnScreen: SCREENS.HOME_HOLIDAY,
    scrollTarget: null,
  });
  assert.deepEqual(goBack(navState), {
    screen: SCREENS.HOME_HOLIDAY,
    returnScreen: SCREENS.HOME_HOLIDAY,
    scrollTarget: "core-event",
  });
});

test("opening post-analysis from regular home preserves regular home as back target", () => {
  const navState = openAnalysis(SCREENS.HOME_REGULAR, EVENT_STATES.POST);
  assert.deepEqual(navState, {
    screen: SCREENS.ANALYSIS_POST,
    returnScreen: SCREENS.HOME_REGULAR,
    scrollTarget: null,
  });
  assert.deepEqual(goBack(navState), {
    screen: SCREENS.HOME_REGULAR,
    returnScreen: SCREENS.HOME_REGULAR,
    scrollTarget: "core-event",
  });
});
