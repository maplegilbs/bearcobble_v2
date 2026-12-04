import { useEffect } from "react";
import { useGoogleMap } from "@react-google-maps/api";
import { reportUnusedDisableDirectives } from "node_modules/eslint/conf/eslint-recommended";

function GeoJSONLayer({ url }) {
    const map = useGoogleMap();

    useEffect(() => {
        if (!map) return;

        let addedFeatures = [];
        let cancelled = false;

        async function loadGeoJSON(params) {
            try {
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`Failed to load ${url}: ${response.status}`)
                }

                const data = await response.json();
                if (!cancelled) {
                    addedFeatures = map.data.addGeoJson(data);
                    map.data.setStyle((feature) => {
                        return {
                            strokeColor: feature.getProperty('stroke'),
                            strokeWeight: feature.getProperty('stroke-width') < 1 ? 1.5 : 3,
                            strokeOpacity: 1,
                            fillOpacity: 0
                        }
                    })
                }
            }
            catch (error) {
                console.error('GeoJSON loading error:', error)
            }

        }

        loadGeoJSON();

        return () => {
            cancelled = true;
            addedFeatures.forEach(feature => map.data.remove(feature))
        }
    }, [map, url])

    return null;
}

export default GeoJSONLayer;