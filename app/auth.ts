export function setUserLoginState(isLoggedIn: boolean) {
  const loginLink = document.querySelector("#login") as HTMLElement;
  const logoutLink = document.querySelector("#logout") as HTMLElement;
  const addTourLink = document.querySelector("#nav-add-tour") as HTMLElement;
  const myToursLink = document.querySelector("#nav-my-tours") as HTMLElement;
  const myReservationLink = document.querySelector(
    "#nav-my-reservations",
  ) as HTMLElement;

  const role = localStorage.getItem("role");

  if (loginLink && logoutLink) {
    if (isLoggedIn) {
      loginLink.style.display = "none";
      logoutLink.style.display = "block";
      if (role === "vodic") {
        if (addTourLink) addTourLink.style.display = "block";
        if (myToursLink) myToursLink.style.display = "block";
        if (myReservationLink) myReservationLink.style.display = "none";
      } else {
        if (addTourLink) addTourLink.style.display = "none";
        if (myToursLink) myToursLink.style.display = "none";
        if (myReservationLink) myReservationLink.style.display = "block";
      }
    } else {
      loginLink.style.display = "block";
      logoutLink.style.display = "none";
      if (addTourLink) addTourLink.style.display = "none";
      if (myToursLink) myToursLink.style.display = "none";
      if (myReservationLink) myReservationLink.style.display = "none";
    }
  }
}

export function handleLogout() {
  localStorage.removeItem("username");
  localStorage.removeItem("role");
  localStorage.removeItem("id");
  setUserLoginState(false);
  window.location.href = "/index.html";
}

export function checkLoginStatus() {
  const username = localStorage.getItem("username");
  if (username) {
    setUserLoginState(true);
  } else {
    setUserLoginState(false);
  }
}

export function initAuth() {
  const logoutElement = document.querySelector("#logout");
  if (logoutElement) {
    logoutElement.addEventListener("click", handleLogout);
  }
  checkLoginStatus();
}
