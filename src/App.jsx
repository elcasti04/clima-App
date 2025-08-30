import { useEffect, useState } from 'react';
import { FaMapMarkerAlt, FaCloud, FaCloudRain } from 'react-icons/fa';
import {
  WiDaySunny,
  WiNightClear,
  WiCloudy,
  WiNightAltCloudy,
  WiRain,
  WiNightAltRain,
  WiSnow,
  WiFog,
  WiThunderstorm,
  WiSprinkle
} from 'react-icons/wi';

const BASE_URL = `https://api.openweathermap.org/data/2.5/weather`;

const config = {
    params: {
        appid: import.meta.env.VITE_OPEN_WEATHER_API_KEY,
        units: 'metric',
        lang: 'es',
    },
};

const getWeatherIcon = (main, iconCode) => {
    const isNight = iconCode?.includes('n');

    switch (main.toLowerCase()) {
        case 'clear':
            return isNight ? <WiNightClear className="text-6xl text-blue-300" /> : <WiDaySunny className="text-6xl text-yellow-400" />;
        case 'clouds':
            return isNight ? <WiNightAltCloudy className="text-6xl text-gray-400" /> : <WiCloudy className="text-6xl text-gray-500" />;
        case 'rain':
            return isNight ? <WiNightAltRain className="text-6xl text-blue-500" /> : <WiRain className="text-6xl text-blue-400" />;
        case 'drizzle':
            return <WiSprinkle className="text-6xl text-blue-300" />;
        case 'thunderstorm':
            return <WiThunderstorm className="text-6xl text-yellow-600" />;
        case 'snow':
            return <WiSnow className="text-6xl text-cyan-300" />;
        case 'mist':
        case 'fog':
        case 'haze':
        case 'smoke':
        case 'dust':
        case 'sand':
        case 'ash':
        case 'squall':
        case 'tornado':
            return <WiFog className="text-6xl text-gray-400" />;
        default:
            return <WiDaySunny className="text-6xl text-yellow-400" />;
    }
};

function App() {
    const [cityName, setCityName] = useState('');
    const [weather, setWeather] = useState(null);
    const [searchValue, setSearchValue] = useState('');
    const [Cords, setCords] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('https://ipinfo.io/json')
            .then((res) => res.json())
            .then((data) => {
                if (data.city) {
                    setCityName(data.city);
                } else {
                    console.warn('No se pudo obtener la ciudad desde IP');
                }
            })
            .catch((err) => console.error('Error al obtener IP:', err));
    }, []);

    const params = new URLSearchParams(config.params).toString();

    useEffect(() => {
        setLoading(true);
        if (!cityName) return;

        fetch(`${BASE_URL}?q=${cityName}&${params}`)
            .then((res) => res.json())
            .then((data) =>
                setWeather({
                    city: data.name,
                    country: data.sys.country,
                    temp: data.main.temp,
                    humidity: data.main.humidity,
                    wind_speed: data.wind.speed,
                    clouds: data.clouds.all,
                    description: data.weather[0].description,
                    main: data.weather[0].main,
                    icon: data.weather[0].icon,
                }),
            )
            .finally(() => {
                setTimeout(() => setLoading(false), 500);
            });
    }, [cityName, params]);

    useEffect(() => {
        if (!Cords) return;
        fetch(`${BASE_URL}?lat=${Cords.lat}&lon=${Cords.lon}&${params}`)
            .then((res) => res.json())
            .then((data) =>
                setWeather({
                    city: data.name,
                    country: data.sys.country,
                    temp: data.main.temp,
                    humidity: data.main.humidity,
                    wind_speed: data.wind.speed,
                    clouds: data.clouds.all,
                    description: data.weather[0].description,
                    main: data.weather[0].main,
                    icon: data.weather[0].icon,
                }),
            );
    }, [Cords, params]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (searchValue === '') return;
        setCityName(searchValue);
    };

    const getCords = () => {
        if (!navigator.geolocation) {
            console.error('Geolocalización no es soportada por este navegador.');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setCords({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                });
            },
            (err) => {
                console.error('Error al obtener la ubicación:', err);
            }
        );
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center mt-10 text-white">
                <div className="relative">
                    <div className="animate-spin rounded-full h-14 w-14 border-4 border-t-transparent border-white"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl">☁️</span>
                    </div>
                </div>
                <span className="mt-3 text-sm font-medium">Cargando clima...</span>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-r from-sky-500 to-yellow-400 min-h-dvh grid place-content-center">
            <div className="bg-blue-200 rounded-lg p-4 shadow-md border">
                <form onSubmit={handleSubmit}>
                    <input
                        className="py-3 bg-white text-black border p-2 rounded ml-3 h-10"
                        type="text"
                        placeholder="Enter city name"
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                    />
                    <button
                        className="ml-5 bg-blue-500 text-white p-2 rounded hover:bg-blue-700 h-11"
                        type="submit"
                    >
                        <img src="/lupa.png" alt="search" className="w-6 h-7" />
                    </button>
                    <button
                        onClick={getCords}
                        className="ml-5 bg-blue-500 text-white p-2 rounded hover:bg-blue-700 h-11"
                    >
                        <FaMapMarkerAlt className="w-6 h-7" />
                    </button>
                </form>

                <p className="my-4 text-center">-----------------------------------------------------</p>

                <div className="flex justify-center mt-4">
                    {getWeatherIcon(weather?.main || '', weather?.icon || '')}
                </div>

                <h3 className="mt-8 text-4xl font-bold text-center">
                    {weather.city}, {weather.country}
                </h3>
                <h2 className="text-2xl font-bold text-center">
                    {weather.temp} <span>°C</span>
                </h2>
                <p className="text-center text-xl font-bold text-gray-800 capitalize">
                    {weather.description}
                </p>

                <ul className="mt-4 flex flex-col gap-2 items-center justify-center sm:flex-row sm:gap-6">
                    <li>
                        <FaCloud className="text-4xl text-blue-500" />
                        <span>{weather.clouds}% Nublado</span>
                    </li>
                    <li>
                        <FaCloudRain className="text-4xl text-blue-500" />
                        <span>{weather.humidity}% Humedad</span>
                    </li>
                </ul>

                <div className="mt-4 text-gray-800 text-center">{weather.city}</div>
            </div>
        </div>
    );
}

export default App;
