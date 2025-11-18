// dataStore.js

import { uiController } from "./uiController.js";

// 현재 영업중인지 확인하는 함수
function isCurrentlyOpen(marker) {
    // isOpen이 false면 영업 안 함
    if (marker.isOpen === false) return false;

    // 영업시간 정보가 없으면 영업중으로 간주
    if (!marker.startTime || !marker.endTime) return true;

    const now = new Date();
    const currentDay = ["일", "월", "화", "수", "목", "금", "토"][now.getDay()];
    const currentTime = now.getHours() * 60 + now.getMinutes();

    // 휴무일 체크
    if (marker.closedDays && marker.closedDays.includes(currentDay)) {
        return false;
    }

    // 영업시간 파싱
    const [startHour, startMin] = marker.startTime.split(":").map(Number);
    const [endHour, endMin] = marker.endTime.split(":").map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    // 현재 시간이 영업시간 내인지 확인
    return currentTime >= startMinutes && currentTime <= endMinutes;
}

export var store = {
    allMarkers: [],
    allReviews: [],
    currentMarkers: [],

    currentState: {
        searchQuery: "",
        category: "전체",
        sortType: "highRating",
        isOpenNow: false,
    },
};

export function updateState(newState) {
    Object.assign(store.currentState, newState);
    uiController.refreshAllViews();
}

export function setInitialData(markers, reviews) {
    store.allMarkers = markers;
    store.allReviews = reviews;
    uiController.ready();
}

export function getFilteredAndSortedMarkers() {
    const state = store.currentState;

    let filtered = store.allMarkers.filter((marker) => {
        const matchesSearch =
            !state.searchQuery ||
            marker.title
                .toLowerCase()
                .includes(state.searchQuery.toLowerCase()) ||
            (marker.description &&
                marker.description
                    .toLowerCase()
                    .includes(state.searchQuery.toLowerCase()));

        const matchesCategory =
            state.category === "전체" ||
            (state.category === "Best"
                ? marker.isBest
                : marker.category === state.category);

        // 영업중 필터 로직 개선
        const matchesOpenNow = !state.isOpenNow || isCurrentlyOpen(marker);

        return matchesSearch && matchesCategory && matchesOpenNow;
    });

    // 정렬: 0점 맛집은 맨 뒤로
    filtered.sort((a, b) => {
        if (state.sortType === "highRating") {
            // 0점인 경우 맨 뒤로
            if (a.averageRating === 0 && b.averageRating !== 0) return 1;
            if (a.averageRating !== 0 && b.averageRating === 0) return -1;
            return b.averageRating - a.averageRating;
        } else if (state.sortType === "latest") {
            return b.timestamp - a.timestamp;
        }
        return 0;
    });

    store.currentMarkers = filtered;
    return filtered;
}
