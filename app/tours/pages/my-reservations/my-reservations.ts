import { TourReservationService } from "../../service/tour-reservation.service";
import { initAuth } from "../../../auth";

const reservationService = new TourReservationService();

function loadReservations(): void {
  const touristIdString = localStorage.getItem("id");
  const container = document.querySelector(
    "#reservationsContainer",
  ) as HTMLDivElement;

  if (!touristIdString) {
    window.location.href = "../../../users/pages/login/login.html";
    return;
  }
  const touristId = parseInt(touristIdString);

  reservationService
    .getByTourist(touristId)
    .then((reservations) => {
      container.innerHTML = "";
      if (reservations.length === 0) {
        container.innerHTML = "<p>You have no reservations yet.</p>";
        return;
      }
      reservations.forEach((res) => {
        const card = document.createElement("div");
        card.className = "tour-id";

        const tourDate = res.tour?.dateTime
          ? res.tour.dateTime.replace("T", " ")
          : "Unknown";
        const tourName = res.tour?.name ? res.tour.name : "Unknown Tour";

        card.innerHTML = `
            <h3>${tourName}</h3>
            <p><strong>Date:</strong> ${tourDate}</p>
            <p><strong>Guests:</strong> ${res.numberOfPeople}</p>
            <p><strong>Status:</strong> <span class="status-text status-objavljeno">${res.status}</span></p>
            <div class="tour-actions">
                <button class="btn-delete" id="cancel-${res.id}">Cancel</button>
            </div>
            `;

        container.appendChild(card);

        const cancelButton = card.querySelector(
          `#cancel-${res.id}`,
        ) as HTMLButtonElement;
        cancelButton.addEventListener("click", () => {
          if (confirm("Are you sure you want to cancel this reservation?")) {
            reservationService
              .cancel(res.id!)
              .then(() => {
                alert("Reservation canceled successfully!");
                loadReservations();
              })
              .catch((error) => {
                console.error("Error canceling reservation:", error);
                alert(`Cannot cancel: ${error.message}`);
              });
          }
        });
      });
    })
    .catch((error) => {
      console.error("Error loading reservations:", error);
      alert(`Failed to load reservations: ${error.message}`);
    });
}
initAuth();
loadReservations();
