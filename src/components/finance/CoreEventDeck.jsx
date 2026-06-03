import React, { useEffect, useMemo, useRef, useState } from "react";
import CoreEventCard from "./CoreEventCard";
import { C } from "./shared";
import { EVENT_STATES } from "../../navigation";

const GAP = 12;

export default function CoreEventDeck({
  onOpenAnalysis,
  initialEventState = EVENT_STATES.PRE,
  eventData,
}) {
  const cards = useMemo(
    () => [
      { key: EVENT_STATES.PRE, title: "公布前解读", state: EVENT_STATES.PRE },
      { key: EVENT_STATES.POST, title: "公布后解读", state: EVENT_STATES.POST },
    ],
    [],
  );
  const initialIndex = cards.findIndex((card) => card.state === initialEventState);
  const [activeIndex, setActiveIndex] = useState(initialIndex >= 0 ? initialIndex : 0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(null);
  const viewportRef = useRef(null);
  const slideRefs = useRef([]);
  const getInteractiveElement = (target) => {
    if (!target) {
      return null;
    }
    const element =
      target instanceof HTMLElement
        ? target
        : target instanceof Node
          ? target.parentElement
          : null;
    return element?.closest(
      "button, a, input, textarea, select, [role='button'], .ant-btn, .ant-segmented",
    );
  };
  const isInteractiveTarget = (target) => {
    return Boolean(getInteractiveElement(target));
  };
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    currentX: 0,
    startedOnInteractive: false,
    hasCrossedDragThreshold: false,
  });

  useEffect(() => {
    const updateMetrics = () => {
      const viewport = viewportRef.current;
      const activeSlide = slideRefs.current[activeIndex];
      const activeCard = activeSlide?.firstElementChild;
      if (viewport) {
        setContainerWidth(viewport.clientWidth);
      }
      if (activeCard) {
        setContainerHeight(activeCard.offsetHeight);
      }
    };

    updateMetrics();

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateMetrics);
      if (viewportRef.current) {
        observer.observe(viewportRef.current);
      }
      slideRefs.current.forEach((slide) => {
        const card = slide?.firstElementChild;
        if (card) {
          observer.observe(card);
        }
      });
    }

    window.addEventListener("resize", updateMetrics);
    return () => {
      window.removeEventListener("resize", updateMetrics);
      observer?.disconnect();
    };
  }, [activeIndex]);

  const goToIndex = (index) => {
    const clampedIndex = Math.max(0, Math.min(index, cards.length - 1));
    setActiveIndex(clampedIndex);
    setDragOffset(0);
    setIsDragging(false);
  };

  const handlePointerDown = (event) => {
    if (!viewportRef.current || cards.length <= 1) {
      return;
    }
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      currentX: event.clientX,
      startedOnInteractive: isInteractiveTarget(event.target),
      hasCrossedDragThreshold: false,
    };
    setIsDragging(false);
    setDragOffset(0);
  };

  const handlePointerMove = (event) => {
    if (dragStateRef.current.pointerId !== event.pointerId || dragStateRef.current.startedOnInteractive) {
      return;
    }
    const deltaX = event.clientX - dragStateRef.current.startX;
    dragStateRef.current.currentX = event.clientX;
    if (!dragStateRef.current.hasCrossedDragThreshold) {
      if (Math.abs(deltaX) < 8) {
        return;
      }
      dragStateRef.current.hasCrossedDragThreshold = true;
      setIsDragging(true);
      viewportRef.current?.setPointerCapture?.(event.pointerId);
    }
    if (!dragStateRef.current.hasCrossedDragThreshold) {
      return;
    }
    setDragOffset(deltaX);
  };

  const handlePointerEnd = (event) => {
    if (dragStateRef.current.startedOnInteractive) {
      dragStateRef.current = {
        pointerId: null,
        startX: 0,
        currentX: 0,
        startedOnInteractive: false,
        hasCrossedDragThreshold: false,
      };
      return;
    }
    if (dragStateRef.current.pointerId !== event.pointerId) {
      return;
    }
    if (!dragStateRef.current.hasCrossedDragThreshold) {
      dragStateRef.current = {
        pointerId: null,
        startX: 0,
        currentX: 0,
        startedOnInteractive: false,
        hasCrossedDragThreshold: false,
      };
      setIsDragging(false);
      setDragOffset(0);
      return;
    }
    const deltaX = dragStateRef.current.currentX - dragStateRef.current.startX;
    const threshold = Math.max(48, containerWidth * 0.18);
    let nextIndex = activeIndex;

    if (Math.abs(deltaX) > threshold) {
      nextIndex = deltaX < 0 ? activeIndex + 1 : activeIndex - 1;
    }

    viewportRef.current?.releasePointerCapture?.(event.pointerId);
    goToIndex(nextIndex);
    dragStateRef.current = {
      pointerId: null,
      startX: 0,
      currentX: 0,
      startedOnInteractive: false,
      hasCrossedDragThreshold: false,
    };
  };

  return (
    <div style={{ marginBottom: 28 }}>
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          overflow: "hidden",
          position: "relative",
          touchAction: "pan-y",
          cursor: isDragging ? "grabbing" : "grab",
          userSelect: "none",
          height: containerHeight ?? "auto",
          transition: isDragging ? "none" : "height 0.25s ease",
        }}
      >
        {cards.map((card, index) => {
          const isActive = index === activeIndex;
          const isNeighbor = Math.abs(index - activeIndex) === 1;
          const shouldShow = isActive || isNeighbor || containerWidth === 0;
          const restingOffset = (index - activeIndex) * (containerWidth + GAP);
          const currentOffset = shouldShow ? restingOffset + dragOffset : restingOffset;

          return (
            <div
              key={card.key}
              ref={(node) => {
                slideRefs.current[index] = node;
              }}
              style={{
                position: isActive ? "relative" : "absolute",
                top: 0,
                left: 0,
                width: "100%",
                minWidth: 0,
                visibility: shouldShow ? "visible" : "hidden",
                pointerEvents: isActive ? "auto" : "none",
                transform: `translate3d(${currentOffset}px, 0, 0)`,
                transition: isDragging ? "none" : "transform 0.28s ease",
                willChange: "transform",
              }}
            >
              <CoreEventCard
                eventState={card.state}
                onOpenAnalysis={onOpenAnalysis}
                compact
                eventData={eventData}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          marginTop: 10,
          padding: 4,
          gap: 4,
          borderRadius: 14,
          background: "rgba(238,241,246,0.92)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8)",
        }}
      >
        {cards.map((card, index) => {
          const selected = index === activeIndex;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => goToIndex(index)}
              style={{
                minWidth: 0,
                height: 34,
                border: "none",
                borderRadius: 10,
                background: selected ? "#fff" : "transparent",
                color: selected ? C.brand : C.muted,
                fontSize: 13,
                fontWeight: selected ? 700 : 500,
                fontFamily: "inherit",
                cursor: "pointer",
                boxShadow: selected ? "0 8px 18px rgba(23,31,50,0.08), inset 0 0 0 1px rgba(237,106,46,0.12)" : "none",
              }}
            >
              {card.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}
