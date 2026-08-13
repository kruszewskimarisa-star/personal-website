const nameForm = document.getElementById("nameForm");
const nameInput = document.getElementById("nameInput");
const welcomeMessage = document.getElementById("welcomeMessage");
const lastVisitMessage = document.getElementById("lastVisitMessage");

let currentWeatherDescription = "loading the weather";

function formatDateTimeEST(date = new Date()) {
  const timeOptions = {
    timeZone: "America/New_York",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  };

  const dateOptions = {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  };

  return {
    time: date.toLocaleTimeString("en-US", timeOptions),
    date: date.toLocaleDateString("en-US", dateOptions)
  };
}

function getHourInEST() {
  const hourString = new Date().toLocaleString("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    hour12: false
  });

  return parseInt(hourString, 10);
}

function getGreeting() {
  const hour = getHourInEST();

  if (hour < 12) {
    return "Good morning";
  } else if (hour < 18) {
    return "Good afternoon";
  } else {
    return "Good evening";
  }
}

function getWeatherDescription(code) {
  const weatherDescriptions = {
    0: "clear sky",
    1: "mainly clear",
    2: "partly cloudy",
    3: "overcast",
    45: "foggy",
    48: "foggy with frost",
    51: "light drizzle",
    53: "moderate drizzle",
    55: "dense drizzle",
    56: "light freezing drizzle",
    57: "dense freezing drizzle",
    61: "slight rain",
    63: "moderate rain",
    65: "heavy rain",
    66: "light freezing rain",
    67: "heavy freezing rain",
    71: "slight snow",
    73: "moderate snow",
    75: "heavy snow",
    77: "snow grains",
    80: "slight rain showers",
    81: "moderate rain showers",
    82: "violent rain showers",
    85: "slight snow showers",
    86: "heavy snow showers",
    95: "thunderstorm",
    96: "thunderstorm with slight hail",
    99: "thunderstorm with heavy hail"
  };

  return weatherDescriptions[code] || "unpredictable weather";
}

async function fetchWeather() {
  try {
    const latitude = 42.3314;
    const longitude = -83.0458;

    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch weather.");
    }

    const data = await response.json();
    const weatherCode = data.current_weather.weathercode;
    currentWeatherDescription = getWeatherDescription(weatherCode);
    updateWelcomeMessage();
  } catch (error) {
    currentWeatherDescription = "weather data is unavailable right now";
    updateWelcomeMessage();
  }
}

function updateWelcomeMessage() {
  if (!welcomeMessage) return;

  const savedName = localStorage.getItem("userName") || " ";
  const previousVisit = localStorage.getItem("lastVisit");
  const greeting = getGreeting();
  const currentDateTime = formatDateTimeEST();

  welcomeMessage.textContent =
    `${greeting} ${savedName}! It’s ${currentDateTime.time} EST on ${currentDateTime.date}, and it’s ${currentWeatherDescription} in Detroit right now.`;

  if (previousVisit) {
    lastVisitMessage.textContent = `Btw, you last visited on ${previousVisit} EST.`;
  } else {
    lastVisitMessage.textContent = "This looks like your first visit here. Welcome in.";
  }
}

if (nameForm) {
  nameForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const enteredName = nameInput.value.trim();

    if (enteredName !== "") {
      localStorage.setItem("userName", enteredName);
      updateWelcomeMessage();
      nameInput.value = "";
    }
  });
}

window.addEventListener("load", function () {
  updateWelcomeMessage();
  fetchWeather();

  const now = formatDateTimeEST();
  localStorage.setItem("lastVisit", `${now.date} at ${now.time}`);
});

setInterval(updateWelcomeMessage, 1000);