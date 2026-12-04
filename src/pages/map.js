
//Libraries
import { GoogleMap, useJsApiLoader, KmlLayer, useGoogleMap } from "@react-google-maps/api";
import { useCallback, useEffect, useState } from "react";
//Components
import GeoJSONLayer from '@/components/geo_json_layers'
//Styles
import map_styles from '@/styles/map_page_styles.module.scss'

export async function getServerSideProps() {
    return ({ props: { apiKey: process.env.GOOGLE_MAPS_API } })
}

function GeoJSONInteractions() {
    const map = useGoogleMap();

    useEffect(() => {
        if (!map) return;
        const infoWindow = new google.maps.InfoWindow();

        const listener = map.data.addListener('click', (event) => {
            const name = event.feature.getProperty('name');
            const content = document.createElement('div');
            content.textContent = name || "Try again";

            infoWindow.setContent(content)
            infoWindow.setPosition(event.latLng)
            infoWindow.open(map)
        });

        return () => {
            listener.remove();
            infoWindow.close();
        };

    }, [map])

    return null
}

export default function Woods_Map({ apiKey }) {
    const [map, setMap] = useState(null);
    const [infoWindow, setInfoWindow] = useState(null)
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey
    })

    function locate() {
        map.setZoom(19);
        navigator.geolocation.getCurrentPosition(initialLocate, locateError, options)
        navigator.geolocation.watchPosition(locateSuccess, locateError, options)
    }

    function initialLocate(position) {
        map.setZoom(18);
        const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
        }
        map.setCenter(pos);
        infoWindow.setContent("<img src='https://sapmappers.com/sensors/bearcobble/Images/bearpaw.png' width='17px'>");
    }

    function locateSuccess(position) {
        const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
        };
        infoWindow.setPosition(pos);
        infoWindow.open(map);
        console.log(position.coords.accuracy);
    };

    function locateError() {
        alert("Error: Make sure location settings are on and the site is using https.");
    };

    const options = {
        enableHighAccuracy: true,
        maximumAge: 30000,
        timeout: 27000
    };

    function handleLocationError(browserHasGeolocation, infoWindow, pos) {
        infoWindow.setPosition(pos);
        infoWindow.setContent(
            browserHasGeolocation
                ? "Error: Make sure location settings are on and the site is using https"
                : "Error: Your browser doesn't support geolocation."
        );
        infoWindow.open(map);
    }


    const onLoad = useCallback(function callback(map) {
        const bounds = new window.google.maps.LatLngBounds(
            new window.google.maps.LatLng(44.184285, -72.961111),
            new window.google.maps.LatLng(44.163204, -72.942872))
        map.fitBounds(bounds);
        setInfoWindow(new window.google.maps.InfoWindow())
        setMap(map)
    }, [])

    const onUnmount = useCallback(function callback(map) {
        setMap(null)
    }, [])


    return isLoaded ? (
        <div className={map_styles.map_container}>

            <GoogleMap
                mapContainerStyle={{ height: '95vh', width: '100%' }}
                center={{ lat: 44.172887, lng: -72.956834 }}
                zoom={15}
                onLoad={onLoad}
                onUnmount={onUnmount}
                options={{
                    mapTypeId: 'terrain',
                    mapTypeControl: true,
                    controlSize: 30,
                    styles: [{
                        featureType: "poi",
                        elementType: "labels", // Use "all" to hide park/campus polygons too
                        stylers: [{ visibility: "off" }],
                    }]
                }}

            >

                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Conductors_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Roads_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Driveway_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Section1_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Section2_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Section3_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Section4_20261204.json'
                />
                <GeoJSONLayer
                    url='https://sapmappers.com/sensors/bearcobble/GEOJSON/Section5_20261204.json'
                />


                <button className={map_styles.zoom_to_me} onClick={locate}>Zoom To Me</button>

                <GeoJSONInteractions />
            </GoogleMap>
        </div>
    ) : <></>

}