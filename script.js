const apiKey = "0641ffa434cb2753b88bbfe1638bd7c7";

document.getElementById("getWeatherBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value.trim();
  if (city) getWeather(city);
});

document.getElementById("locBtn").addEventListener("click", getWeatherByLocation);

async function getWeather(city) {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
    const data = await res.json();
    if (data.cod !== 200) {
      document.getElementById("currentSection").innerHTML = "<p>❌ City not found</p>";
      return;
    }

    const { name, sys, weather, main, wind } = data;
    const icon = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

    document.getElementById("weatherIcon").src = icon;
    document.getElementById("temp").textContent = `${main.temp.toFixed(1)}°C`;
    document.getElementById("desc").textContent = weather[0].description;
    document.getElementById("extraDetails").innerHTML = `
      📍 ${name}, ${sys.country}<br>
      💧 Humidity: ${main.humidity}%<br>
      💨 Wind: ${wind.speed} m/s<br>
      🌡 Feels Like: ${main.feels_like.toFixed(1)}°C<br>
      🕒 ${new Date().toLocaleTimeString()}
    `;

    getForecast(city);
  } catch (err) {
    console.error(err);
  }
}

async function getForecast(city) {
  const forecastBox = document.getElementById("forecast");
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`);
    const data = await res.json();
    const days = data.list.filter((_, i) => i % 8 === 0).slice(1, 4);

    forecastBox.innerHTML = days.map(d => {
      const date = new Date(d.dt_txt);
      return `
        <div class="day">
          <h4>${date.toLocaleDateString('en-US', { weekday: 'short' })}</h4>
          <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png" alt="">
          <p>${d.main.temp.toFixed(1)}°C</p>
        </div>`;
    }).join("");
  } catch (err) {
    forecastBox.innerHTML = "<p>⚠️ Forecast not available.</p>";
  }
}

function getWeatherByLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async pos => {
      const { latitude, longitude } = pos.coords;
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`);
      const data = await res.json();
      getWeather(data.name);
    }, () => alert("❌ Location access denied."));
  } else {
    alert("Geolocation not supported.");
  }
}
