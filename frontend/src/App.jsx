import React, { useState, useEffect } from 'react'
import { Shield, MapPin, Navigation } from 'lucide-react'
import MapComponent from './components/MapComponent.jsx'
import RoutePanel from './components/RoutePanel.jsx'
import Header from './components/Header.jsx'
import './App.css'

function App() {
  const [routes, setRoutes] = useState([])
  const [selectedRoute, setSelectedRoute] = useState(null)
  const [loading, setLoading] = useState(false)
  const [userLocation, setUserLocation] = useState([17.348, 78.557])
  const [mapCenter, setMapCenter] = useState([17.348, 78.557])
  const [showRiskAlert, setShowRiskAlert] = useState(false)
  const [pendingRiskyRoute, setPendingRiskyRoute] = useState(null)

  const getUserLocation = () => {
    if (navigator.geolocation) {
      setLoading(true)
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          const newLocation = [latitude, longitude]
          setUserLocation(newLocation)
          setMapCenter(newLocation)
          setLoading(false)
        },
        (error) => {
          console.error('Error getting location:', error)
          setLoading(false)
          alert('Unable to get your location. Using default location.')
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      )
    } else {
      alert('Geolocation is not supported by this browser.')
    }
  }

  const confirmRiskyRoute = () => {
    if (pendingRiskyRoute) {
      setSelectedRoute(pendingRiskyRoute)
      // Start navigation for risky route
      console.log(`🚨 Starting navigation on risky route: ${pendingRiskyRoute.name}`)
      alert(`🚨 Navigation started on RISKY route: ${pendingRiskyRoute.name}\nPlease be careful!`)
    }
    setShowRiskAlert(false)
    setPendingRiskyRoute(null)
  }

  const cancelRiskyRoute = () => {
    setShowRiskAlert(false)
    setPendingRiskyRoute(null)
  }

  useEffect(() => {
    getUserLocation()
  }, [])

  return (
    <div className="app">
      {/* Global Risk Alert Modal */}
      {showRiskAlert && (
        <div className="risk-alert-overlay">
          <div className="risk-alert-modal">
            <div className="risk-alert-header">
              <span style={{fontSize: '24px'}}>⚠️</span>
              <h3>Safety Warning - Risky Route</h3>
            </div>
            <div className="risk-alert-content">
              <p>You are about to navigate through a route with safety concerns:</p>
              <div className="route-danger-details">
                <h4>{pendingRiskyRoute?.name}</h4>
                <p><strong>Safety Score:</strong> {pendingRiskyRoute?.safetyScore}/5 ⚠️</p>
                <p><strong>Distance:</strong> {pendingRiskyRoute?.distance_km} km</p>
                <p><strong>Time:</strong> {pendingRiskyRoute?.duration_min} min</p>
              </div>
              <div className="danger-factors">
                <strong>Safety Concerns:</strong>
                <ul>
                  {pendingRiskyRoute?.riskFactors.map((factor, index) => (
                    <li key={index}>🚫 {factor}</li>
                  ))}
                </ul>
              </div>
              <p className="warning-text">
                This route has significant safety risks. Are you sure you want to proceed?
              </p>
            </div>
            <div className="risk-alert-actions">
              <button 
                className="cancel-btn"
                onClick={cancelRiskyRoute}
              >
                🚫 Cancel
              </button>
              <button 
                className="confirm-danger-btn"
                onClick={confirmRiskyRoute}
              >
                🚨 Proceed Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <Header />
      
      <div className="app-container">
        <RoutePanel 
          routes={routes}
          setRoutes={setRoutes}
          selectedRoute={selectedRoute}
          setSelectedRoute={setSelectedRoute}
          loading={loading}
          setLoading={setLoading}
          userLocation={userLocation}
          getUserLocation={getUserLocation}
          setMapCenter={setMapCenter}
          setShowRiskAlert={setShowRiskAlert}
          setPendingRiskyRoute={setPendingRiskyRoute}
        />
        
        <MapComponent 
          routes={routes}
          selectedRoute={selectedRoute}
          setSelectedRoute={setSelectedRoute}
          userLocation={userLocation}
          mapCenter={mapCenter}
          setShowRiskAlert={setShowRiskAlert}
          setPendingRiskyRoute={setPendingRiskyRoute}
        />
      </div>
    </div>
  )
}

export default App