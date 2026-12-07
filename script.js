
// PetPal - a small virtual pet game

// Getting elements from the page
const adoptScreen = document.getElementById("adopt-screen");
const petScreen = document.getElementById("pet-screen");
const nameInput = document.getElementById("name-input");
const adoptError = document.getElementById("adopt-error");
const petNameText = document.getElementById("pet-name");
const petEmoji = document.getElementById("pet");
const speechText = document.getElementById("speech");
const moodLabel = document.getElementById("mood-label");

// Pet options
const petEmojis = {
  cat: "🐱",
  dog: "🐶",
  bunny: "🐰"
};


let pet = null;
let chosenType = "cat";



// Sound effects
let soundEnabled = true;


// Background music
const backgroundMusic = new Audio("sounds/background.mp3");

backgroundMusic.loop = true;
backgroundMusic.volume = 0.2;

// Start background music
function startMusic() {
  if (soundEnabled) {
    backgroundMusic.play().catch(function () {
      console.log("Music will start after user interaction.");
    });
  }
}

function playSound(name) {
  if (!soundEnabled) return;

  const sound = new Audio("sounds/" + name + ".mp3");
  sound.volume = 0.5;

  sound.play().catch(function (error) {
    console.log("Could not play sound:", error);
  });
}

// Turn sound on or off
const soundButton = document.getElementById("sound-toggle");

soundButton.addEventListener("click", function () {
  soundEnabled = !soundEnabled;

  soundButton.textContent = soundEnabled
    ? "🔊 Sound ON"
    : "🔇 Sound OFF";

  if (soundEnabled) {
    startMusic();
  } else {
    backgroundMusic.pause();
  }
});

// Selecting a pet
const choiceButtons = document.querySelectorAll(".choice");

choiceButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    choiceButtons.forEach(function (b) {
      b.classList.remove("selected");
    });

    button.classList.add("selected");
    chosenType = button.dataset.type;
  });
});

// Adopting the pet
document.getElementById("adopt-btn").addEventListener("click", function () {
  const name = nameInput.value.trim();

  if (name === "") {
    adoptError.textContent = "Please give your pet a name!";
    return;
  }

  pet = {
    name: name,
    type: chosenType,
    happiness: 80,
    fullness: 80,
    energy: 80,
    cleanliness: 80
  };

  adoptError.textContent = "";
  savePet();
  showPetScreen();
  playSound("adopt");
  startMusic();
  say("Hi, I'm " + pet.name + "! Nice to meet you!");
});

// Switching between screens
function showPetScreen() {
  adoptScreen.classList.add("hidden");
  petScreen.classList.remove("hidden");

  petNameText.textContent = pet.name;
  petEmoji.textContent = petEmojis[pet.type];

  updateScreen();
}

function showAdoptScreen() {
  petScreen.classList.add("hidden");
  adoptScreen.classList.remove("hidden");
  nameInput.value = "";
  
}

// Keep the values within 0 and 100
function limit(number) {
  if (number > 100) return 100;
  if (number < 0) return 0;
  return number;
}

// What happens when we interact with the pet
const actions = {
  feed: function () {
    pet.fullness = limit(pet.fullness + 25);
    pet.cleanliness = limit(pet.cleanliness - 3);
    say("Yum! That was delicious!");
    animate("bounce");
    playSound("feed");
  },

  play: function () {
    pet.happiness = limit(pet.happiness + 20);
    pet.energy = limit(pet.energy - 12);
    pet.fullness = limit(pet.fullness - 6);
    pet.cleanliness = limit(pet.cleanliness - 6);
    say("That was so much fun! Again!");
    animate("bounce");
    playSound("play");
  },

  sleep: function () {
    pet.energy = limit(pet.energy + 35);
    pet.fullness = limit(pet.fullness - 5);
    say("Zzz... that was a nice nap.");
    animate("sleepy");
    playSound("sleep");
  },

  bath: function () {
    pet.cleanliness = limit(pet.cleanliness + 35);
    pet.happiness = limit(pet.happiness - 3);
    say("Splish splash! I'm squeaky clean!");
    animate("shake");
    playSound("bath");
  },

  pet: function () {
    pet.happiness = limit(pet.happiness + 10);
    say("Aww, I love cuddles!");
    animate("bounce");
    playSound("pet");
  }
};

// Handling the action buttons
document.querySelectorAll(".actions button").forEach(function (button) {
  button.addEventListener("click", function () {
    const action = button.dataset.action;

    actions[action]();
    updateScreen();
    savePet();
  });
});

// Checking the pet's mood
function getMood() {
  if (pet.energy < 25) return { face: "😴", text: "Sleepy" };
  if (pet.fullness < 25) return { face: "🍖", text: "Hungry" };
  if (pet.cleanliness < 25) return { face: "🤢", text: "Needs a bath" };
  if (pet.happiness < 30) return { face: "😢", text: "Sad" };

  const everythingGood =
    pet.happiness >= 60 &&
    pet.fullness >= 60 &&
    pet.energy >= 60 &&
    pet.cleanliness >= 60;

  if (everythingGood) {
    return { face: "😄", text: "Happy" };
  }

  return { face: "🙂", text: "Okay" };
}

// Updating the bars and mood on the page
function updateScreen() {
  setBar("happiness-bar", pet.happiness);
  setBar("fullness-bar", pet.fullness);
  setBar("energy-bar", pet.energy);
  setBar("cleanliness-bar", pet.cleanliness);

  const mood = getMood();
  moodLabel.textContent = mood.face + " " + mood.text;
}

function setBar(id, value) {
  const bar = document.getElementById(id);

  bar.style.width = value + "%";
  bar.classList.toggle("low", value < 30);
}

function say(message) {
  speechText.textContent = message;
}

// Adding a small animation to the pet
function animate(className) {
  petEmoji.classList.remove("bounce", "shake", "sleepy");

  void petEmoji.offsetWidth;
  petEmoji.classList.add(className);

  setTimeout(function () {
    petEmoji.classList.remove(className);
  }, 600);
}

// The pet's needs decrease over time
setInterval(function () {
  if (pet === null) return;

  pet.fullness = limit(pet.fullness - 2);
  pet.happiness = limit(pet.happiness - 1);
  pet.energy = limit(pet.energy - 1);
  pet.cleanliness = limit(pet.cleanliness - 1);

  updateScreen();
  savePet();

  const mood = getMood();

  if (mood.text === "Hungry") say("My tummy is rumbling...");
  if (mood.text === "Sleepy") say("I'm so tired... can I nap?");
  if (mood.text === "Sad") say("Can we play? I miss you!");
  if (mood.text === "Needs a bath") say("I feel a bit stinky...");
}, 4000);

// Saving the pet so it stays after refreshing
function savePet() {
  localStorage.setItem("petpal-pet", JSON.stringify(pet));
}

// Loading the saved pet
function loadPet() {
  const saved = localStorage.getItem("petpal-pet");

  if (saved) {
    pet = JSON.parse(saved);
    showPetScreen();
    say("Welcome back! I missed you!");
    startMusic();
  }
}

// Starting over with a new pet
document.getElementById("reset-btn").addEventListener("click", function () {
  if (confirm("Say goodbye to " + pet.name + " and adopt a new pet?")) {
    localStorage.removeItem("petpal-pet");
    pet = null;
    showAdoptScreen();
  }
});

// Start the game
loadPet();
