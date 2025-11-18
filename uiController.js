// uiController.js

import {
    store,
    updateState,
    getFilteredAndSortedMarkers,
} from "./dataStore.js";
import { getMap, clearAndDrawMarkers, openMarkerInfowindow } from "./map.js";

const uiController = {
    init: function () {
        this.setupEventListeners();
        const sortSelect = document.getElementById("reviewSortSelect");
        if (sortSelect) {
            sortSelect.value = "highRating";
        }
    },

    ready: function () {
        if (store && store.currentState) {
            this.updateCategoryButtonUI(store.currentState.category);
        }
        this.refreshAllViews();
    },

    setupEventListeners: function () {
        // 검색 기능
        const searchBar = document.getElementById("searchBar");
        if (searchBar) {
            searchBar.addEventListener("keyup", (e) => {
                updateState({ searchQuery: e.target.value.trim() });
            });
        }

        // 필터 초기화 버튼
        const resetBtn = document.getElementById("resetFilterBtn");
        if (resetBtn) {
            resetBtn.addEventListener("click", () => {
                // 검색어 초기화
                document.getElementById("searchBar").value = "";

                // 카테고리 전체로 리셋
                updateState({
                    searchQuery: "",
                    category: "전체",
                    isOpenNow: false,
                });

                // 영업중 필터 버튼 비활성화
                const openNowBtn = document.getElementById("openNowFilterBtn");
                if (openNowBtn) {
                    openNowBtn.classList.remove("active");
                }

                this.updateCategoryButtonUI("전체");
            });
        }

        // 카테고리 필터
        document
            .querySelectorAll("#categoryFilter .category-item")
            .forEach((button) => {
                if (button) {
                    button.addEventListener("click", (e) =>
                        this.handleCategoryFilter(e.target)
                    );
                }
            });

        // 영업중 필터
        const openNowBtn = document.getElementById("openNowFilterBtn");
        if (openNowBtn) {
            openNowBtn.addEventListener("click", (e) =>
                this.handleOpenNowFilter(e.target)
            );
        }

        // 정렬
        const sortSelect = document.getElementById("reviewSortSelect");
        if (sortSelect) {
            sortSelect.addEventListener("change", (e) => {
                updateState({ sortType: e.target.value });
            });
        }
    },

    handleCategoryFilter: function (targetButton) {
        const filter = targetButton.dataset.filter;
        this.updateCategoryButtonUI(filter);
        updateState({ category: filter });
    },

    updateCategoryButtonUI: function (selectedFilter) {
        document
            .querySelectorAll("#categoryFilter .category-item")
            .forEach((btn) => btn.classList.remove("selected"));

        const selectedItem = document.querySelector(
            `.category-item[data-filter="${selectedFilter}"]`
        );
        if (selectedItem) {
            selectedItem.classList.add("selected");
        }
    },

    handleOpenNowFilter: function (targetButton) {
        const isActive = !targetButton.classList.contains("active");
        targetButton.classList.toggle("active");
        updateState({ isOpenNow: isActive });
    },

    refreshAllViews: function () {
        const markers = getFilteredAndSortedMarkers();

        if (typeof clearAndDrawMarkers === "function") {
            clearAndDrawMarkers(markers);
        }

        this.renderRestaurantList(markers);

        // 맛집 개수 업데이트
        this.updateRestaurantCount(markers.length);
    },

    updateRestaurantCount: function (count) {
        const countBadge = document.getElementById("restaurantCount");
        if (countBadge) {
            countBadge.textContent = count;
        }
    },

    renderRestaurantList: function (markers) {
        const listContainer = document.getElementById("restaurantList");
        if (!listContainer) return;

        listContainer.innerHTML = "";

        if (markers.length === 0) {
            listContainer.innerHTML =
                '<p class="guide-text">현재 조건에 맞는 맛집이 없습니다. 🔄 버튼을 눌러 필터를 초기화해 보세요.</p>';
            return;
        }

        markers.forEach((marker) => {
            const card = document.createElement("div");
            card.className = "restaurant-card";
            card.setAttribute("data-marker-id", marker.id);
            card.onclick = () => {
                const map = getMap();
                if (map) {
                    map.setCenter(
                        new kakao.maps.LatLng(marker.lat, marker.lng)
                    );
                }
                openMarkerInfowindow(marker.id);
            };

            const starHtml = this.getStarRatingHtml(marker.averageRating);
            const bestBadge = marker.isBest
                ? ' <span style="color: #f59e0b; font-weight: 600;">✨ Best</span>'
                : "";

            card.innerHTML = `
                <div class="card-title">${marker.title}${bestBadge}</div>
                <div class="card-category">${marker.category}</div>
                <div class="card-rating">
                    <div class="star-rating">${starHtml}</div>
                    <span>${marker.averageRating.toFixed(1)}점</span>
                </div>
                <div class="card-distance">영업시간: ${
                    marker.operatingHours
                }</div>
            `;
            listContainer.appendChild(card);
        });
    },

    getStarRatingHtml: function (rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5 ? "★" : "";
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

        let html = "";
        for (let i = 0; i < fullStars; i++) html += "★";
        if (halfStar) html += halfStar;
        for (let i = 0; i < emptyStars; i++) html += "☆";
        return html;
    },
};

window.uiController = uiController;
uiController.init();

export { uiController };
