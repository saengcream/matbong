// map.js

import { loadInitialData } from "./apiService.js";
import { store } from "./dataStore.js";
import { uiController } from "./uiController.js";

var map;
var isMarkerMode = false;
var clickListener = null;
var markerMap = new Map();
var selectedRating = 0;
var isAdmin = false;
var currentRoute = null;

const STORAGE_KEY = "matbong_markers";
const ADMIN_KEY = "matbong_admin";

kakao.maps.load(function () {
    var container = document.getElementById("map");
    var options = {
        center: new kakao.maps.LatLng(36.29964541276965, 128.5806936739593),
        level: 1,
        maxLevel: 3,
    };

    map = new kakao.maps.Map(container, options);

    checkAdminStatus();
    loadInitialData();

    setTimeout(() => {
        map.setCenter(
            new kakao.maps.LatLng(36.29964541276965, 128.5806936739593)
        );
        map.setLevel(1);
    }, 500);

    setupStarRatingInput();
    setupTagSelection();

    const adminBtn = document.getElementById("adminLoginBtn");
    if (adminBtn) {
        adminBtn.onclick = function () {
            if (isAdmin) {
                logoutAdmin();
            } else {
                openAdminModal();
            }
        };
    }

    updateMarkerButtonState();
});

export function getMap() {
    return map;
}

function saveMarkersToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store.allMarkers));
    } catch (e) {
        console.error("localStorage 저장 실패:", e);
    }
}

function loadMarkersFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.error("localStorage 불러오기 실패:", e);
    }
    return null;
}

function checkAdminStatus() {
    const adminStatus = localStorage.getItem(ADMIN_KEY);
    if (adminStatus === "true") {
        isAdmin = true;
        updateAdminUI(true);
    }
}

function updateAdminUI(loggedIn) {
    const loginBtn = document.getElementById("adminLoginBtn");

    if (!loginBtn) return;

    if (loggedIn) {
        loginBtn.classList.add("logged-in");
        loginBtn.textContent = "✅ 관리자";
    } else {
        loginBtn.classList.remove("logged-in");
        loginBtn.textContent = "🔐 관리자";
    }

    updateMarkerButtonState();
}

function updateMarkerButtonState() {
    const markerBtn = document.getElementById("markerModeBtn");
    if (markerBtn) {
        markerBtn.disabled = !isAdmin;
        markerBtn.style.opacity = isAdmin ? "1" : "0.5";
        markerBtn.style.cursor = isAdmin ? "pointer" : "not-allowed";
        markerBtn.title = isAdmin ? "마커 추가 모드" : "관리자만 사용 가능";
    }
}

function setupStarRatingInput() {
    const stars = document.querySelectorAll(".star-input");

    stars.forEach((star) => {
        star.addEventListener("click", function () {
            selectedRating = parseInt(this.dataset.value);
            document.getElementById("modalRating").value = selectedRating;
            document.getElementById("ratingValue").textContent =
                selectedRating + ".0점";

            stars.forEach((s, index) => {
                if (index < selectedRating) {
                    s.classList.add("active");
                    s.textContent = "★";
                } else {
                    s.classList.remove("active");
                    s.textContent = "☆";
                }
            });
        });

        star.addEventListener("mouseenter", function () {
            const hoverValue = parseInt(this.dataset.value);
            stars.forEach((s, index) => {
                s.textContent = index < hoverValue ? "★" : "☆";
            });
        });
    });

    const starContainer = document.getElementById("starRatingInput");
    if (starContainer) {
        starContainer.addEventListener("mouseleave", function () {
            stars.forEach((s, index) => {
                s.textContent = index < selectedRating ? "★" : "☆";
            });
        });
    }
}

function setupTagSelection() {
    const tagCheckboxes = document.querySelectorAll(
        'input[name="restaurantTag"]'
    );

    tagCheckboxes.forEach((checkbox) => {
        checkbox.addEventListener("change", function () {
            const checkedCount = document.querySelectorAll(
                'input[name="restaurantTag"]:checked'
            ).length;
            const countElement = document.getElementById("selectedTagCount");
            if (countElement) {
                countElement.textContent = checkedCount;
            }

            if (checkedCount >= 3) {
                tagCheckboxes.forEach((cb) => {
                    if (!cb.checked) {
                        cb.disabled = true;
                    }
                });
            } else {
                tagCheckboxes.forEach((cb) => {
                    cb.disabled = false;
                });
            }
        });
    });
}

function checkAdminPassword() {
    const password = document.getElementById("adminPassword").value;
    const passwordInput = document.getElementById("adminPassword");

    if (!password) {
        passwordInput.style.borderColor = "var(--danger-color)";
        passwordInput.placeholder = "비밀번호를 입력하세요!";
        setTimeout(() => {
            passwordInput.style.borderColor = "";
            passwordInput.placeholder = "••••••••";
        }, 2000);
        return;
    }

    if (password === "matbong2024") {
        isAdmin = true;
        localStorage.setItem(ADMIN_KEY, "true");

        passwordInput.style.borderColor = "var(--success-color)";
        passwordInput.style.background = "#f0fdf4";

        setTimeout(() => {
            updateAdminUI(true);
            closeAdminModal();
            alert("✅ 관리자로 로그인되었습니다!");
        }, 500);
    } else {
        passwordInput.style.borderColor = "var(--danger-color)";
        passwordInput.style.background = "#fef2f2";
        passwordInput.value = "";
        passwordInput.placeholder = "❌ 비밀번호가 틀렸습니다!";
        passwordInput.style.animation = "shake 0.5s";

        setTimeout(() => {
            passwordInput.style.borderColor = "";
            passwordInput.style.background = "white";
            passwordInput.placeholder = "••••••••";
            passwordInput.style.animation = "";
        }, 2000);
    }
}
window.checkAdminPassword = checkAdminPassword;

function logoutAdmin() {
    if (confirm("정말 로그아웃하시겠습니까?")) {
        isAdmin = false;
        localStorage.removeItem(ADMIN_KEY);
        updateAdminUI(false);

        if (isMarkerMode) {
            toggleMarkerMode();
        }

        alert("로그아웃되었습니다!");
    }
}

function openAdminModal() {
    const modal = document.getElementById("adminModal");
    if (modal) {
        modal.classList.add("active");
        const passwordInput = document.getElementById("adminPassword");
        if (passwordInput) {
            passwordInput.value = "";
            passwordInput.focus();

            passwordInput.onkeypress = function (e) {
                if (e.key === "Enter") {
                    checkAdminPassword();
                }
            };
        }
    }
}

function closeAdminModal() {
    document.getElementById("adminModal").classList.remove("active");
}
window.closeAdminModal = closeAdminModal;

export function clearAndDrawMarkers(markersToDraw) {
    if (!map) return;

    markerMap.forEach(({ marker }) => marker.setMap(null));
    markerMap.clear();

    markersToDraw.forEach((data) => {
        const position = new kakao.maps.LatLng(data.lat, data.lng);

        const marker = new kakao.maps.Marker({
            position: position,
            map: map,
        });

        const starHtml = getStarRatingHtml(data.averageRating);
        const bestBadge = data.isBest
            ? '<span class="iw-best">✨ Best</span>'
            : "";

        const tagsHtml =
            data.tags && data.tags.length > 0
                ? `
            <div class="iw-tags">
                ${data.tags
                    .map((tag) => `<span class="iw-tag">${tag}</span>`)
                    .join("")}
            </div>
        `
                : "";

        const iwContent = `
            <div class="iw_inner_styled">
                <h4 class="iw-title">${data.title}</h4>
                <div class="iw-meta">
                    <span class="iw-category">${data.category}</span>
                    ${bestBadge}
                </div>
                <div class="iw-rating">
                    <div class="star-rating">${starHtml}</div>
                    <span>${data.averageRating.toFixed(1)}점</span>
                </div>
                <p class="iw-description">${data.description || "설명 없음"}</p>
                <div class="iw-hours">영업 시간: ${data.operatingHours}</div>
                ${tagsHtml}
                <div class="iw-footer">
                    <button data-lat="${data.lat}" data-lng="${
            data.lng
        }" data-title="${data.title}"
                            class="iw-navi-btn">
                        🚗 길찾기
                    </button>
                    ${
                        isAdmin
                            ? `
                    <button data-id="${data.id}" data-title="${data.title}"
                            class="iw-delete-btn">
                        삭제
                    </button>
                    `
                            : ""
                    }
                </div>
            </div>
        `;

        const infowindow = new kakao.maps.InfoWindow({
            content: iwContent,
            removable: true,
            zIndex: 10,
        });

        kakao.maps.event.addListener(marker, "click", function () {
            markerMap.forEach((entry) => entry.infowindow.close());
            infowindow.open(map, marker);

            setTimeout(() => {
                const naviBtn = document.querySelector(
                    `.iw_inner_styled [data-lat="${data.lat}"][data-lng="${data.lng}"].iw-navi-btn`
                );
                if (naviBtn) {
                    naviBtn.onclick = (e) => {
                        e.stopPropagation();
                        openKakaoMapRoute(data.lat, data.lng, data.title);
                    };
                }

                if (isAdmin) {
                    const deleteBtn = document.querySelector(
                        `.iw_inner_styled [data-id="${data.id}"].iw-delete-btn`
                    );
                    if (deleteBtn) {
                        deleteBtn.onclick = (e) => {
                            e.stopPropagation();
                            deleteMarkerById(data.id, data.title);
                            infowindow.close();
                        };
                    }
                }
            }, 0);
        });

        markerMap.set(data.id, { marker: marker, infowindow: infowindow });
    });
}

function getStarRatingHtml(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? "★" : "";
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    let html = "";
    for (let i = 0; i < fullStars; i++) html += "★";
    if (halfStar) html += halfStar;
    for (let i = 0; i < emptyStars; i++) html += "☆";
    return html;
}

export function openMarkerInfowindow(markerId) {
    if (!map) return;
    const entry = markerMap.get(markerId);
    if (entry && entry.marker && entry.infowindow) {
        markerMap.forEach((e) => e.infowindow.close());
        entry.infowindow.open(map, entry.marker);
    }
}
window.openMarkerInfowindow = openMarkerInfowindow;

function toggleMarkerMode() {
    if (!map) return;

    if (!isAdmin) {
        alert(
            "❌ 관리자만 마커를 추가할 수 있습니다!\n\n우측 상단의 '🔐 관리자' 버튼을 눌러 로그인해주세요."
        );
        return;
    }

    isMarkerMode = !isMarkerMode;
    const btn = document.getElementById("markerModeBtn");

    if (isMarkerMode) {
        btn.textContent = "📍 마커 추가 (On)";
        btn.style.backgroundColor = "var(--secondary-color)";
        btn.style.color = "white";

        clickListener = kakao.maps.event.addListener(
            map,
            "click",
            function (mouseEvent) {
                if (isMarkerMode) {
                    const latlng = mouseEvent.latLng;
                    openModal(latlng.getLat(), latlng.getLng());
                }
            }
        );
    } else {
        btn.textContent = "📍 마커 추가 (Off)";
        btn.style.backgroundColor = "transparent";
        btn.style.color = "var(--text-color)";

        if (clickListener) {
            kakao.maps.event.removeListener(clickListener);
            clickListener = null;
        }
        closeModal();
    }
}
window.toggleMarkerMode = toggleMarkerMode;

function setupModalClickListener() {
    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
        overlay.onclick = (e) => {
            if (e.target.classList.contains("modal-overlay")) {
                closeModal();
            }
        };
    });
}

function openModal(lat, lng) {
    if (!isMarkerMode) return;

    setupModalClickListener();

    document.getElementById("markerModal").classList.add("active");
    document.getElementById("modalTitle").value = "";
    document.getElementById("modalCategory").value = "";
    document.getElementById("modalDescription").value = "";
    document.getElementById("modalHoursStart").value = "11:00";
    document.getElementById("modalHoursEnd").value = "22:00";
    document.getElementById("modalLat").value = lat;
    document.getElementById("modalLng").value = lng;

    document.querySelectorAll('input[name="closedDay"]').forEach((cb) => {
        cb.checked = false;
    });

    selectedRating = 0;
    document.getElementById("modalRating").value = 0;
    document.getElementById("ratingValue").textContent = "0.0점";
    document.querySelectorAll(".star-input").forEach((s) => {
        s.classList.remove("active");
        s.textContent = "☆";
    });

    document.querySelectorAll('input[name="restaurantTag"]').forEach((cb) => {
        cb.checked = false;
        cb.disabled = false;
    });
    const tagCount = document.getElementById("selectedTagCount");
    if (tagCount) {
        tagCount.textContent = "0";
    }
}
window.openModal = openModal;

function closeModal() {
    document.getElementById("markerModal").classList.remove("active");
    document.getElementById("deleteModal").classList.remove("active");
    document.getElementById("successModal").classList.remove("active");
    document.getElementById("adminModal").classList.remove("active");
}
window.closeModal = closeModal;

function saveMarkerDetails() {
    const title = document.getElementById("modalTitle").value.trim();
    const category = document.getElementById("modalCategory").value;
    const description = document
        .getElementById("modalDescription")
        .value.trim();
    const rating = parseFloat(document.getElementById("modalRating").value);
    const lat = parseFloat(document.getElementById("modalLat").value);
    const lng = parseFloat(document.getElementById("modalLng").value);

    const startTime = document.getElementById("modalHoursStart").value;
    const endTime = document.getElementById("modalHoursEnd").value;

    const closedDays = Array.from(
        document.querySelectorAll('input[name="closedDay"]:checked')
    ).map((cb) => cb.value);

    let hoursText = `${startTime} ~ ${endTime}`;
    if (closedDays.length > 0) {
        hoursText += ` (${closedDays.join(", ")} 휴무)`;
    }

    const selectedTags = Array.from(
        document.querySelectorAll('input[name="restaurantTag"]:checked')
    ).map((cb) => cb.value);

    if (!title) {
        alert("상호명을 입력해주세요.");
        return;
    }
    if (!category) {
        alert("카테고리를 선택해주세요.");
        return;
    }
    if (rating === 0) {
        alert("별점을 선택해주세요.");
        return;
    }

    const newMarker = {
        id: Date.now(),
        lat: lat,
        lng: lng,
        title: title,
        description: description || "설명 없음",
        category: category,
        averageRating: rating,
        isBest: rating >= 4.5,
        isOpen: true,
        timestamp: Date.now(),
        operatingHours: hoursText,
        startTime: startTime,
        endTime: endTime,
        closedDays: closedDays,
        tags: selectedTags,
    };

    store.allMarkers.push(newMarker);
    saveMarkersToStorage();

    if (uiController) {
        uiController.refreshAllViews();
    }

    closeModal();
    document.getElementById("successModal").classList.add("active");

    const bestMessage = newMarker.isBest ? " (✨ Best 맛집으로 자동 등록)" : "";
    document.getElementById(
        "successMessage"
    ).textContent = `${title}${bestMessage}이(가) 지도에 성공적으로 추가되었습니다.`;

    setTimeout(() => {
        closeModal();
    }, 2000);
}
window.saveMarkerDetails = saveMarkerDetails;

function deleteMarkerById(id, title) {
    if (!isAdmin) {
        alert("관리자만 삭제할 수 있습니다!");
        return;
    }

    setupModalClickListener();
    document.getElementById("deleteModal").classList.add("active");
    document.getElementById(
        "deleteMessage"
    ).textContent = `'${title}' 마커를 정말 삭제하시겠습니까?`;
    document.getElementById("confirmDeleteBtn").onclick = () =>
        confirmDelete(id, title);
}
window.deleteMarkerById = deleteMarkerById;

function confirmDelete(id, title) {
    store.allMarkers = store.allMarkers.filter((m) => m.id !== id);
    saveMarkersToStorage();

    const markerEntry = markerMap.get(id);
    if (markerEntry && markerEntry.marker) {
        markerEntry.marker.setMap(null);
        markerMap.delete(id);
    }

    if (uiController) {
        uiController.refreshAllViews();
    }

    closeModal();
    document.getElementById("successModal").classList.add("active");
    document.getElementById(
        "successMessage"
    ).textContent = `'${title}' 마커가 성공적으로 삭제되었습니다.`;

    setTimeout(() => {
        closeModal();
    }, 2000);
}
window.confirmDelete = confirmDelete;

function openKakaoMapRoute(lat, lng, name) {
    if (currentRoute) {
        currentRoute.setMap(null);
    }

    const startPosition = map.getCenter();
    const endPosition = new kakao.maps.LatLng(lat, lng);

    const linePath = [
        new kakao.maps.LatLng(startPosition.getLat(), startPosition.getLng()),
        endPosition,
    ];

    currentRoute = new kakao.maps.Polyline({
        path: linePath,
        strokeWeight: 5,
        strokeColor: "#b8976a",
        strokeOpacity: 0.7,
        strokeStyle: "solid",
    });

    currentRoute.setMap(map);

    const bounds = new kakao.maps.LatLngBounds();
    bounds.extend(startPosition);
    bounds.extend(endPosition);
    map.setBounds(bounds);

    setTimeout(() => {
        if (
            confirm(
                `${name}까지의 경로가 표시되었습니다.\n\n카카오맵에서 자세한 길찾기를 시작하시겠습니까?`
            )
        ) {
            const kakaoMapUrl = `https://map.kakao.com/link/to/${encodeURIComponent(
                name
            )},${lat},${lng}`;
            window.open(kakaoMapUrl, "_blank");
        }
    }, 500);
}
window.openKakaoMapRoute = openKakaoMapRoute;

function goToMyLocation() {
    if (!map) return;

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function (position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                const locPosition = new kakao.maps.LatLng(lat, lng);

                map.setCenter(locPosition);
                map.setLevel(1);

                const message = '<div style="padding:5px;">📍 현재 위치</div>';
                const infowindow = new kakao.maps.InfoWindow({
                    content: message,
                });

                const marker = new kakao.maps.Marker({
                    position: locPosition,
                });

                marker.setMap(map);
                infowindow.open(map, marker);

                setTimeout(() => {
                    infowindow.close();
                    marker.setMap(null);
                }, 3000);
            },
            function (error) {
                alert("위치 정보를 가져올 수 없습니다. GPS를 켜주세요.");
            }
        );
    } else {
        alert("이 브라우저는 위치 정보를 지원하지 않습니다.");
    }
}
window.goToMyLocation = goToMyLocation;

function setMapType(maptype) {
    if (!map) return;

    var roadmapBtn = document.getElementById("btnRoadmap");
    var skyviewBtn = document.getElementById("btnSkyview");

    if (maptype === "roadmap") {
        map.setMapTypeId(kakao.maps.MapTypeId.ROADMAP);
        if (roadmapBtn) roadmapBtn.className = "selected_btn";
        if (skyviewBtn) skyviewBtn.className = "btn";
    } else {
        map.setMapTypeId(kakao.maps.MapTypeId.HYBRID);
        if (roadmapBtn) roadmapBtn.className = "btn";
        if (skyviewBtn) skyviewBtn.className = "selected_btn";
    }
}
window.setMapType = setMapType;

function zoomIn() {
    if (!map) return;
    map.setLevel(map.getLevel() - 1);
}
window.zoomIn = zoomIn;

function zoomOut() {
    if (!map) return;

    if (map.getLevel() >= 3) {
        return;
    }

    map.setLevel(map.getLevel() + 1);
}
window.zoomOut = zoomOut;

export function loadStoredMarkers() {
    const stored = loadMarkersFromStorage();
    if (stored && stored.length > 0) {
        return stored;
    }
    return null;
}
