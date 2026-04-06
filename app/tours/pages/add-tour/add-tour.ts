import { initAuth } from "../../../auth";
import { KeyPoint } from "../../model/key-point.model";
import { Tour } from "../../model/tour.model";
import { KeyPointService } from "../../service/key-point.service";
import { TourService } from "../../service/tour.service";

const tourService = new TourService();
const keyPointService = new KeyPointService();

function initializeForm(): void {
  const submitBtn = document.querySelector("#submitBtn") as HTMLButtonElement;
  const cancelBtn = document.querySelector("#cancelBtn") as HTMLButtonElement;
  const urlParams = new URLSearchParams(window.location.search);
  const tourId = urlParams.get("id");

  const formTitle = document.querySelector("h2");

  if (tourId) {
    if (formTitle) formTitle.textContent = "Update Your Tour";
    if (submitBtn) submitBtn.textContent = "Save changes";
    const keyPointsSection = document.querySelector(
      "#keyPointsSection",
    ) as HTMLDivElement;
    if (keyPointsSection) {
      keyPointsSection.style.display = "block";
    }

    tourService
      .getById(parseInt(tourId))
      .then((tour) => {
        (document.querySelector("#name") as HTMLInputElement).value = tour.name;
        (document.querySelector("#description") as HTMLInputElement).value =
          tour.description;
        (document.querySelector("#maxGuests") as HTMLInputElement).value =
          tour.maxGuests.toString();
        const formattedDate = tour.dateTime.substring(0, 16);
        (document.querySelector("#dateTime") as HTMLInputElement).value =
          formattedDate;
        if (tour.keyPoints) {
          renderKeyPoints(tour.keyPoints, parseInt(tourId));
        }
      })
      .catch((error) => {
        alert("Failed to load tour details.");
        console.error(error.status, error.message);
      });

    if (submitBtn) {
      submitBtn.addEventListener("click", updateTour);
      setupKeyPointFormListeners(parseInt(tourId));
    }
  } else {
    if (formTitle) formTitle.textContent = "Create a New Tour";
    if (submitBtn) submitBtn.addEventListener("click", saveNewTour);
  }
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      window.location.href = "/tours/pages/tour-list/tour-list.html";
    });
  }
}

function collectData(): Tour | null {
  const guideIdString = localStorage.getItem("id");
  if (!guideIdString) {
    alert("You must be logged in to create a tour!");
    return null;
  }
  const name = (document.querySelector("#name") as HTMLInputElement).value;
  const description = (
    document.querySelector("#description") as HTMLTextAreaElement
  ).value;
  const dateTimeRaw = (document.querySelector("#dateTime") as HTMLInputElement)
    .value;
  const maxGuestsString = (
    document.querySelector("#maxGuests") as HTMLInputElement
  ).value;

  if (!name || !description || !dateTimeRaw || !maxGuestsString) {
    alert("Please fill in all fields");
    return null;
  }
  const dateTime = dateTimeRaw + ":00";
  const maxGuests = parseInt(maxGuestsString);
  const guideId = parseInt(guideIdString);

  return {
    name: name,
    description: description,
    dateTime: dateTime,
    maxGuests: maxGuests,
    guideId: guideId,
  };
}

function saveNewTour(): void {
  const newTour = collectData();
  if (!newTour) return;

  tourService
    .create(newTour)
    .then(() => {
      window.location.href = "/tours/pages/tour-list/tour-list.html";
    })
    .catch((error) => {
      console.error(error.status, error.message);
      alert("Failed to add tour.");
    });
}

function updateTour(): void {
  const urlParams = new URLSearchParams(window.location.search);
  const tourId = urlParams.get("id");
  const tourData = collectData();

  if (!tourData || !tourId) return;

  tourData.id = parseInt(tourId);
  tourService
    .update(tourData)
    .then(() => {
      window.location.href = "/tours/pages/tour-list/tour-list.html";
    })
    .catch((error) => {
      console.error(error.status, error.message);
      alert("Failed to update tour.");
    });
}

function setupKeyPointFormListeners(tourId: number): void {
  const showaddKeyPointBtn = document.querySelector(
    "#showAddKeyPointBtn",
  ) as HTMLButtonElement;
  const addKeyPointForm = document.querySelector(
    "#addKeyPointForm",
  ) as HTMLFormElement;
  const cancelKpBtn = document.querySelector(
    "#cancelKpBtn",
  ) as HTMLButtonElement;
  const submitKpBtn = document.querySelector(
    "#submitKpBtn",
  ) as HTMLButtonElement;

  if (showaddKeyPointBtn && addKeyPointForm) {
    showaddKeyPointBtn.addEventListener("click", () => {
      addKeyPointForm.style.display = "block";
      showaddKeyPointBtn.style.display = "none";
    });
  }

  if (cancelKpBtn && addKeyPointForm && showaddKeyPointBtn) {
    cancelKpBtn.addEventListener("click", () => {
      addKeyPointForm.style.display = "none";
      showaddKeyPointBtn.style.display = "block";
      addKeyPointForm.reset();
    });
  }

  if (submitKpBtn) {
    const submitHandler = () => saveNewKeyPoint(tourId);
    submitKpBtn.removeEventListener("click", submitHandler);
    submitKpBtn.addEventListener("click", submitHandler);
  }
}

function renderKeyPoints(keyPoints: KeyPoint[], tourId: number) {
  const container = document.querySelector("#keyPointsList") as HTMLDivElement;
  if (!container) return;
  container.innerHTML = "";
  keyPoints.sort((a, b) => a.order - b.order);

  keyPoints.forEach((kp) => {
    const card = document.createElement("div");
    card.className = "key-point-card";
    card.setAttribute("data-order", kp.order.toString());
    card.setAttribute("data-id", kp.order.toString());
    card.innerHTML = `<div class="kp-info">
    <h5>${kp.order}. ${kp.name}</h5>
    <p>${kp.description}</p>
  </div>`;
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn-kp";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => {
      if (kp.id && confirm(`Are you sure you want to delete "${kp.name}"?`)) {
        keyPointService
          .delete(tourId, kp.id)
          .then(() => {
            card.remove();
          })
          .catch((err) => {
            alert("Failed to delete key point.");
            console.error(err);
          });
      }
    });
    card.appendChild(deleteBtn);
    container.appendChild(card);
  });
}

function saveNewKeyPoint(tourId: number): void {
  const nameInput = document.querySelector("#kpName") as HTMLInputElement;
  const descInput = document.querySelector(
    "#kpDescription",
  ) as HTMLInputElement;
  const imgInput = document.querySelector("#kpImageUrl") as HTMLInputElement;
  const latInput = document.querySelector("#kpLat") as HTMLInputElement;
  const lonInput = document.querySelector("#kpLon") as HTMLInputElement;

  if (
    !nameInput.value ||
    !descInput.value ||
    !imgInput.value ||
    !latInput.value ||
    !lonInput.value
  ) {
    alert("Please fill in all fields.");
    return;
  }

  let maxOrder = 0;
  const allCards = document.querySelectorAll(".key-point-card");

  allCards.forEach((card) => {
    const order = parseInt((card as HTMLElement).dataset.order || "0");
    if (order > maxOrder) {
      maxOrder = order;
    }
  });
  const newKeyPoint: KeyPoint = {
    order: maxOrder + 1,
    name: nameInput.value,
    description: descInput.value,
    imageUrl: imgInput.value,
    latitude: parseFloat(latInput.value),
    longitude: parseFloat(lonInput.value),
    tourId: tourId,
  };

  keyPointService
    .create(tourId, newKeyPoint)
    .then(() => {
      tourService.getById(tourId).then((tour) => {
        if (tour.keyPoints) {
          renderKeyPoints(tour.keyPoints, tourId);
        }
      });

      const addKeyPointForm = document.querySelector(
        "#addKeyPointForm",
      ) as HTMLFormElement;
      const showaddKeyPointBtn = document.querySelector(
        "#showAddKeyPointBtn",
      ) as HTMLButtonElement;
      addKeyPointForm.style.display = "none";
      showaddKeyPointBtn.style.display = "block";
      addKeyPointForm.reset();
    })
    .catch((error) => {
      alert("Failed to add key point.");
      console.error(error);
    });
}

//LOGIN

initAuth();
initializeForm();
