// apiService.js

import { setInitialData } from "./dataStore.js";
import { getMap } from "./map.js";

const initialMarkers = [
    {
        id: 101,
        lat: 36.29965471555084,
        lng: 128.5806715978469,
        title: "빽다방의성도리원점",
        description: "신입생이라면 빽다방 위치부터 외워라",
        category: "카페/디저트",
        averageRating: 5.0,
        isBest: true,
        isOpen: true,
        timestamp: 1678886400000,
        operatingHours: "9:00 ~ 21:00 (월 휴무, 주말은 10:00 오픈)",
        startTime: "9:00",
        endTime: "21:00",
        closedDays: ["월"],
        tags: ["인기 메뉴 있어요", "가볍게 오기 좋아요", "재방문 의사 있어요"], // 추가
    },
    {
        id: 102,
        lat: 36.30177597437666,
        lng: 128.57646746290158,
        title: "의성마늘소덕향",
        description: "밥든든하게먹기goat식당",
        category: "고기류",
        averageRating: 5.0,
        isBest: true,
        isOpen: true,
        timestamp: 1679059200000,
        operatingHours: "11:00 ~ 21:00",
        startTime: "11:00",
        endTime: "21:00",
        closedDays: [],
        tags: ["인기 메뉴 있어요", "양이 많아요", "맛이 신선해요"],
    },
];

const initialReviews = [];

export function loadInitialData() {
    const map = getMap();

    if (map) {
        const bounds = new kakao.maps.LatLngBounds();
        initialMarkers.forEach((marker) => {
            bounds.extend(new kakao.maps.LatLng(marker.lat, marker.lng));
        });

        map.setBounds(bounds);
    }

    setInitialData(initialMarkers, initialReviews);
}
