import { TourService } from "../../service/tour.service";
import { Tour, TourResults } from "../../model/tour.model";
import { initAuth } from "../../../auth";

const tourService = new TourService();

function loadTours(): void {
  const guideIdString = localStorage.getItem("id");
  const toursContainer = document.querySelector(
    "#toursContainer",
  ) as HTMLDivElement;

  if (!guideIdString) {
    alert("You must be logged in to view your tours!.");
    window.location.href = "../../../users/pages/login/login.html";
    return;
  }

  if (!toursContainer) return;

  const guideId = parseInt(guideIdString);

  tourService
    .getAllForGuide(guideId)
    .then((results: TourResults) => {
      toursContainer.innerHTML = "";

      if (results.data.length === 0) {
        const noTourMsg = document.createElement("p");
        noTourMsg.textContent =
          "You don't have any tours yet. Click 'Add tour' to create one.";
        toursContainer.appendChild(noTourMsg);
        return;
      }
      results.data.forEach((tour: Tour) => {
        const card = document.createElement("div");
        card.className = "tour-card";

        const title = document.createElement("h3");
        title.textContent = tour.name;
        card.appendChild(title);

        const description = document.createElement("p");
        description.className = "tour-description";
        description.textContent = tour.description;
        card.appendChild(description);

        const date = document.createElement("p");
        date.innerHTML = `<strong>Date:</strong> ${tour.dateTime.replace("T", " ")}`;
        card.appendChild(date);

        const guests = document.createElement("p");
        guests.innerHTML = `<strong>Max Guests:</strong> ${tour.maxGuests}`;
        card.appendChild(guests);

        const statusLabel = document.createElement("p");
        const trenutniStatus = tour.status ? tour.status : "u pripremi";
        statusLabel.innerHTML = `<strong>Status:</strong> <span class="status-text">${trenutniStatus}</span>`;
        const statusSpan = statusLabel.querySelector(
          ".status-text",
        ) as HTMLElement;
        if (trenutniStatus === "objavljeno") {
          statusSpan.classList.add("status-objavljeno");
        } else if (trenutniStatus === "otkazano") {
          statusSpan.classList.add("status-otkazano");
        } else {
          statusSpan.classList.add("status-u-pripremi");
        }
        card.appendChild(statusLabel);

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "tour-actions";

        const editButton = document.createElement("button");
        editButton.className = "btn-edit";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
          if (tour.id) {
            window.location.href = `/tours/pages/add-tour/add-tour.html?id=${tour.id}`;
          }
        });
        actionsDiv.appendChild(editButton);

        const deleteButton = document.createElement("button");
        deleteButton.className = "btn-delete";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
          if (tour.id) {
            const confirmDelete = confirm(
              `Are you sure you want to delete ${tour.name}?`,
            );
            if (confirmDelete) {
              tourService
                .delete(tour.id)
                .then(() => {
                  card.remove();
                })
                .catch((error) => {
                  alert("Failed to delete tour.");
                  console.error(error.status, error.message);
                });
            }
          }
        });
        actionsDiv.appendChild(deleteButton);

        if (trenutniStatus === "u pripremi") {
          const publishBtn = document.createElement("button");
          publishBtn.className = "btn-publish";
          publishBtn.textContent = "Publish";
          publishBtn.disabled = true;

          if (tour.id) {
            tourService
              .getById(tour.id)
              .then((fullTourData) => {
                const hasEnoughKp =
                  fullTourData.keyPoints && fullTourData.keyPoints.length >= 2;
                const hasLongDesc =
                  fullTourData.description &&
                  fullTourData.description.length >= 250;

                if (hasEnoughKp && hasLongDesc) {
                  publishBtn.disabled = false;
                  publishBtn.addEventListener("click", () => {
                    const cleanTourData: Tour = {
                      id: fullTourData.id,
                      name: fullTourData.name,
                      description: fullTourData.description,
                      dateTime: fullTourData.dateTime,
                      maxGuests: fullTourData.maxGuests,
                      guideId: fullTourData.guideId,
                      status: "objavljeno",
                    };

                    tourService
                      .update(cleanTourData)
                      .then(() => {
                        alert("Tour published successfully!");
                        loadTours();
                      })
                      .catch((error) => {
                        alert("Failed to publish tour.");
                        console.error(error.status, error.message);
                      });
                  });
                } else {
                  let reason = "Tour cannot be published because:\n";
                  if (!hasEnoughKp)
                    reason += "- It must have at least 3 key points.\n";
                  if (!hasLongDesc)
                    reason +=
                      "- It must have a description longer than 250 characters. Currently it has " +
                      fullTourData.description.length +
                      " characters.\n";
                  publishBtn.title = reason;
                }
              })
              .catch((err) => {
                alert("Failed to load tour.");
                console.error(err.status, err.message);
              });
          }
          actionsDiv.appendChild(publishBtn);
        }

        card.appendChild(actionsDiv);

        toursContainer.appendChild(card);
      });
    })
    .catch((error) => {
      console.error(error.status, error.message);
      alert("Failed to load tours.");
    });
}

//LOGIN

initAuth();
loadTours();
