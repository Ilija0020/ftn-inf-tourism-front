import { initAuth } from "../../../auth";
import { TourReservationService } from "../../service/tour-reservation.service";
import { TourService } from "../../service/tour.service";

const tourService = new TourService();
const reservationService = new TourReservationService();

let currentPage = 1;
let pageSize = 5;
let orderBy = "Name";
let orderDirection = "ASC";

const sortDropdown = document.getElementById(
  "sortDropdown",
) as HTMLSelectElement;
const orderDropdown = document.getElementById(
  "orderDropdown",
) as HTMLSelectElement;
const pageSizeDropdown = document.getElementById(
  "pageSize",
) as HTMLSelectElement;
const prevPageButton = document.getElementById("prevPage") as HTMLButtonElement;
const nextPageButton = document.getElementById("nextPage") as HTMLButtonElement;
const pageIndicator = document.getElementById(
  "pageIndicator",
) as HTMLSpanElement;
const toursContainer = document.getElementById(
  "exploreToursList",
) as HTMLDivElement;

sortDropdown.addEventListener("change", () => {
  orderBy = sortDropdown.value;
  currentPage = 1;
  renderData();
});

orderDropdown.addEventListener("change", () => {
  orderDirection = orderDropdown.value;
  currentPage = 1;
  renderData();
});

pageSizeDropdown.addEventListener("change", () => {
  pageSize = parseInt(pageSizeDropdown.value);
  currentPage = 1;
  renderData();
});

prevPageButton.addEventListener("click", () => {
  currentPage--;
  renderData();
});

nextPageButton.addEventListener("click", () => {
  currentPage++;
  renderData();
});

function renderData(): void {
  tourService
    .getAllPaged(orderBy, orderDirection, currentPage, pageSize)
    .then((results) => {
      const totalCount = results.totalCount;
      const totalPages = Math.ceil(totalCount / pageSize) || 1;

      prevPageButton.disabled = currentPage === 1;
      nextPageButton.disabled = currentPage === totalPages;
      pageIndicator.textContent = `Page ${currentPage} of ${totalPages}`;

      toursContainer.innerHTML = "";

      const publishedTours = results.data.filter(
        (t) => t.status === "objavljeno",
      );

      if (publishedTours.length === 0) {
        toursContainer.innerHTML = "<p>No tours available.</p>";
        return;
      }

      publishedTours.forEach((tour) => {
        const card = document.createElement("div");
        card.className = "tour-card";

        let shortDesc = tour.description;
        if (shortDesc.length > 250) {
          shortDesc = shortDesc.substring(0, 250) + "...";
        }

        card.innerHTML = `
                <h3>${tour.name}</h3>
                <p class="tour-date"><strong>Date:</strong> ${tour.dateTime.replace("T", " ")}</p>
                <p><strong>Max Guests:</strong> ${tour.maxGuests}</p>
                <p class="tour-desc">${shortDesc}</p>
                <button class="btn-details">View Details</button>
                <div class="tour-details" style="display: none;"></div>
            `;

        const detailsBtn = card.querySelector(
          ".btn-details",
        ) as HTMLButtonElement;
        const detailsContainer = card.querySelector(
          ".tour-details",
        ) as HTMLDivElement;

        detailsBtn.addEventListener("click", () => {
          if (detailsContainer.style.display === "none") {
            if (detailsContainer.innerHTML === "" && tour.id) {
              detailsBtn.textContent = "Loading...";
              tourService.getById(tour.id).then((fullTour) => {
                let kpHTML = "<h4>Key Points:</h4><ul>";
                if (fullTour.keyPoints && fullTour.keyPoints.length > 0) {
                  fullTour.keyPoints
                    .sort((a, b) => a.order - b.order)
                    .forEach((kp) => {
                      kpHTML += `<li><strong>${kp.order}.</strong> - ${kp.description}</li>`;
                    });
                } else {
                  kpHTML += "<li>No key points added yet.</li>";
                }
                kpHTML += "</ul>";

                const touristId = localStorage.getItem("id");
                const role = localStorage.getItem("role");

                if (touristId && role !== "vodic") {
                  kpHTML += `
                  <div class="booking-container">
                  <h4>Book this Tour</h4>
                  <div class="booking-form-row">
                  <label> Guests:</label>
                  <input type="number" id="guests-${tour.id}" class="guests-input" min="1" value="1">
                  <button id="book-btn-${tour.id}" class="btn-success btn-book">Book</button>
                  </div>
                  <p id="book-error-${tour.id}" class="booking-error"></p> 
                  </div>
                  `;
                }

                detailsContainer.innerHTML = kpHTML;
                detailsContainer.style.display = "block";
                detailsBtn.textContent = "Hide Details";

                if (touristId && role !== "vodic") {
                  const bookBtn = document.getElementById(
                    `book-btn-${tour.id}`,
                  ) as HTMLButtonElement;
                  const guestsInput = document.getElementById(
                    `guests-${tour.id}`,
                  ) as HTMLInputElement;
                  const errorMsg = document.getElementById(
                    `book-error-${tour.id}`,
                  ) as HTMLParagraphElement;

                  bookBtn.addEventListener("click", () => {
                    const guestsCount = parseInt(guestsInput.value);
                    if (isNaN(guestsCount) || guestsCount <= 0) {
                      errorMsg.textContent =
                        "Please enter a valid number of guests.";
                      errorMsg.style.display = "block";
                      return;
                    }

                    errorMsg.style.display = "none";
                    bookBtn.textContent = "Booking...";
                    bookBtn.disabled = true;

                    reservationService
                      .create(tour.id!, {
                        tourId: tour.id!,
                        touristId: parseInt(touristId),
                        numberOfPeople: guestsCount,
                      })
                      .then(() => {
                        alert("Reservation successful!");
                        window.location.href =
                          "/tours/pages/my-reservation/my-reservation.html";
                      })
                      .catch((error) => {
                        bookBtn.textContent = "Book";
                        bookBtn.disabled = false;
                        errorMsg.style.display = "block";

                        if (error.status === 400) {
                          errorMsg.textContent = error.message;
                        } else {
                          errorMsg.textContent =
                            error.message || "An error occurred.";
                        }
                      });
                  });
                }
              });
            } else {
              detailsContainer.style.display = "block";
              detailsBtn.textContent = "Hide Details";
            }
          } else {
            detailsContainer.style.display = "none";
            detailsBtn.textContent = "View Details";
          }
        });
        toursContainer.appendChild(card);
      });
    })
    .catch((error) => {
      console.error(error);
      alert("Failed to load tours.");
    });
}

initAuth();
renderData();
