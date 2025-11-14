import React, { useState } from 'react'
import { Search, MapPin, Navigation, Clock, Route, AlertCircle, CheckCircle2, Bike, AlertTriangle } from 'lucide-react'
import './RoutePanel.css'

const RoutePanel = ({ 
  routes, 
  setRoutes, 
  selectedRoute, 
  setSelectedRoute, 
  loading, 
  setLoading,
  userLocation,
  getUserLocation,
  setMapCenter,
  setShowRiskAlert,
  setPendingRiskyRoute
}) => {
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [useCurrentLocation, setUseCurrentLocation] = useState(true)

  const handleFindRoutes = async () => {
    if (!destination.trim()) {
      alert('Please enter a destination')
      return
    }

    setLoading(true)
    
    try {
      const sourceCoords = useCurrentLocation ? userLocation : [17.348, 78.557]
      const destCoords = [17.447, 78.386]
      
      // Use the bike-routes endpoint
      const response = await fetch('/api/bike-routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source: sourceCoords,
          destination: destCoords
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        setRoutes(data.routes)
        if (data.routes.length > 0) {
          // Auto-select the safest route
          setSelectedRoute(data.routes[0])
          setMapCenter(data.routes[0].coordinates?.[0] || userLocation)
        }
      } else {
        alert('Failed to find routes: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error fetching routes:', error)
      alert('Failed to connect to route service. Please make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleRouteSelect = (route) => {
    // Check if the route is risky (score < 2.5)
    if (route.isRisky) {
      setPendingRiskyRoute(route)
      setShowRiskAlert(true)
    } else {
      setSelectedRoute(route)
      setMapCenter(route.coordinates?.[0] || userLocation)
      // Start navigation for safe route
      console.log(`🚴 Starting navigation on route: ${route.name}`)
      alert(`🚴 Navigation started on: ${route.name}\nDistance: ${route.distance_km} km | Time: ${route.duration_min} min`)
    }
  }

  const SafetyBadge = ({ score, label, color, isRisky }) => (
    <div className="safety-badge" style={{ 
      borderColor: color, 
      color,
      background: isRisky ? '#fef2f2' : 'transparent'
    }}>
      {isRisky && <AlertTriangle size={14} style={{ marginRight: '4px' }} />}
      <span className="safety-score">{score}</span>
      <span className="safety-label">{label}</span>
    </div>
  )

  const getRouteIcon = (variation) => {
    switch(variation) {
      case 'safest': return <CheckCircle2 size={16} className="text-green-600" />;
      case 'balanced': return <Route size={16} className="text-blue-600" />;
      case 'fastest': return <Navigation size={16} className="text-orange-600" />;
      case 'scenic': return <MapPin size={16} className="text-purple-600" />;
      default: return <Bike size={16} />;
    }
  }

  return (
    <div className="route-panel">
      <div className="panel-header">
        <div className="header-content">
          <Bike size={24} />
          <div>
            <h2>Bike Route Finder</h2>
            <p>Find safe cycling routes to your destination</p>
          </div>
        </div>
      </div>

      <div className="input-section">
        <div className="input-group">
          <label className="input-label">
            <MapPin size={16} />
            Start Location
          </label>
          <div className="location-options">
            <label className="checkbox-label">
              <input 
                type="checkbox" 
                checked={useCurrentLocation}
                onChange={(e) => setUseCurrentLocation(e.target.checked)}
              />
              Use My Current Location
            </label>
            {useCurrentLocation ? (
              <button 
                className="location-btn"
                onClick={getUserLocation}
                disabled={!!userLocation}
              >
                <MapPin size={16} />
                {userLocation ? 'Location Set' : 'Get My Location'}
              </button>
            ) : (
              <div className="text-input-wrapper">
                <MapPin size={16} className="input-icon" />
                <input
                  type="text"
                  placeholder="Enter start address..."
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">
            <Navigation size={16} />
            Destination
          </label>
          <div className="text-input-wrapper">
            <MapPin size={16} className="input-icon" />
            <input
              type="text"
              placeholder="Enter destination address..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </div>
        </div>

        <button 
          className="find-routes-btn"
          onClick={handleFindRoutes}
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="loading-spinner-small"></div>
              Finding Bike Routes...
            </>
          ) : (
            <>
              <Bike size={18} />
              Find Bike Routes
            </>
          )}
        </button>
      </div>

      {routes.length > 0 && (
        <div className="routes-section">
          <div className="section-header">
            <Bike size={20} />
            <h3>Available Bike Routes ({routes.length})</h3>
          </div>
          <div className="routes-list">
            {routes.map((route) => (
              <div 
                key={route.id}
                className={`route-card ${selectedRoute?.id === route.id ? 'selected' : ''} ${route.recommended ? 'recommended' : ''} ${route.isRisky ? 'risky' : ''}`}
                onClick={() => handleRouteSelect(route)}
              >
                {route.recommended && (
                  <div className="recommended-badge">
                    <CheckCircle2 size={14} />
                    Recommended
                  </div>
                )}
                
                {route.isRisky && (
                  <div className="risky-indicator">
                    <AlertTriangle size={12} />
                    Risky Route
                  </div>
                )}
                
                <div className="route-header">
                  <div className="route-info">
                    <div className="route-title">
                      {getRouteIcon(route.variation)}
                      <h4>{route.name}</h4>
                    </div>
                    <p className="route-description">{route.description}</p>
                    <div className="route-meta">
                      <span className="meta-item">
                        <Clock size={14} />
                        {route.duration_min} min
                      </span>
                      <span className="meta-item">
                        <Route size={14} />
                        {route.distance_km} km
                      </span>
                      <span className="meta-item">
                        <Bike size={14} />
                        {route.bikeLanes === 'full' ? 'Dedicated Lanes' : 
                         route.bikeLanes === 'partial' ? 'Some Lanes' : 'No Lanes'}
                      </span>
                    </div>
                  </div>
                  <SafetyBadge 
                    score={route.safetyScore} 
                    label={route.safetyLabel}
                    color={route.safetyColor}
                    isRisky={route.isRisky}
                  />
                </div>
                
                {route.riskFactors && route.riskFactors.length > 0 && (
                  <div className="risk-factors">
                    <div className="factors-header">
                      <AlertCircle size={16} />
                      <span>Safety Notes</span>
                    </div>
                    <ul>
                      {route.riskFactors.map((factor, index) => (
                        <li key={index}>{factor}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="route-actions">
                  <button 
                    className={`select-route-btn ${route.isRisky ? 'risky-btn' : ''}`}
                    disabled={selectedRoute?.id === route.id}
                  >
                    {selectedRoute?.id === route.id ? (
                      <>
                        <CheckCircle2 size={16} />
                        Selected
                      </>
                    ) : (
                      <>
                        <Navigation size={16} />
                        Select Route
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {routes.length === 0 && !loading && (
        <div className="empty-state">
          <div className="empty-icon">
            <Bike size={48} />
          </div>
          <h3>Find Bike Routes</h3>
          <p>Enter your destination to see safety-rated cycling options</p>
        </div>
      )}
    </div>
  )
}

export default RoutePanel;