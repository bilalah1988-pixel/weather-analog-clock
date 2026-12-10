# Weather Analog Clock

A numbered analog clock for Home Assistant with a sweeping orange seconds hand, indoor and outdoor temperature readings and an optional five-day forecast. Both temperatures use regular (400) weight. The card adapts to the space available and follows the dashboard theme.

## HACS installation

Open HACS → ⋮ → Custom repositories. Add `https://github.com/bilalah1988-pixel/weather-analog-clock` as **Dashboard**, download **Weather Analog Clock**, then refresh your browser and add the card to your dashboard.

## Manual installation

1. Copy `weather-analog-clock.js` to `/config/www/`. Create the www folder if needed. Restart Home Assistant if this is the first time you have created that folder.
2. Turn on Advanced mode in your user profile. Open **Settings → Dashboards → ⋮ → Resources → Add resource**. Enter `/local/weather-analog-clock.js` and choose **JavaScript module**.
3. Refresh the dashboard, choose **Edit dashboard → Add card → Weather Analog Clock** and select your weather entity. Optionally select an indoor temperature sensor or thermostat. Save the card.

## Settings

The dashboard card editor sets shared defaults. Use the sliders icon on the card to override settings for the current browser and signed-in user. **Use dashboard defaults** clears those overrides. Browser storage must be available to retain settings across visits. Set a different Device settings profile for each copy on the same dashboard view if configuring cards manually.

Choose automatic, stacked or horizontal layout. Automatic places the clock beside the temperatures when the card is at least 460 px wide. Change clock diameter, temperature size and card padding to adjust the footprint. The dashboard layout controls the available width. Set colours for each temperature icon and the seconds hand. Seconds, date, animated weather and daily forecast each have a switch. The forecast uses the Home Assistant weather forecast card and requires a provider with daily forecasts. The clock uses the Home Assistant time zone unless the user's time-zone preference is local.

## Example dashboard YAML

```yaml
type: custom:weather-analog-clock
entity: weather.example
indoor_entity: sensor.example_indoor_temperature
profile: living-room
layout: auto
clock_size: 190
temperature_size: 30
padding: 18
show_seconds: true
show_date: true
show_forecast: true
animate: true
outdoor_colour: '#ef695c'
indoor_colour: '#ffac61'
seconds_colour: '#ff923e'
```

Replace the example entities with those on your installation. Omit indoor_entity to display only outdoor temperature.
