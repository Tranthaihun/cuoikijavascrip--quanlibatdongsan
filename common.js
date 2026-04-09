export const getMenuStyles = (menuOpened) => {
  if (document.documentElement.clientWidth <= 800) {
    return { right: !menuOpened && "-100%" };
  }
};

export const sliderSettings = {
  slidesPerView: 1,
  spaceBetween: 50,
  breakpoints: {
    480: {
      slidesPerView: 1,
    },
    600: {
      slidesPerView: 2
    },
    750: {
      slidesPerView: 3
    },
    1100: {
      slidesPerView: 4,
    },
  },

};
export const updateFavourites = (id, favourites) => {
  // Đảm bảo luôn là mảng để tránh lỗi `.includes` khi favourites = undefined/null
  const safeFavs = Array.isArray(favourites) ? favourites : [];

  if (safeFavs.includes(id)) {
    return safeFavs.filter((resId) => resId !== id);
  } else {
    return [...safeFavs, id];
  }
};

export const checkFavourites = (id, favourites) => {
  const safeFavs = Array.isArray(favourites) ? favourites : [];
  return safeFavs.includes(id) ? "#fa3e5f" : "white";
};

export const validateString = (value) => {
  return value?.length < 3 || value === null
    ? "Must have atleast 3 characters"
    : null;
};
