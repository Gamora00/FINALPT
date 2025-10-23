$(document).ready(function () {
  var map = L.map('map').setView([10.669644, 122.948844], 17);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

  let markers = [];
  let routingControl = null;
  let routesList = [];
  let currentAlt = 0;
  let switchBtn, endBtn; // define globally for scope

  var customControl = L.control({ position: 'topright' });
  customControl.onAdd = function () {
    var div = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
    L.DomEvent.disableClickPropagation(div);

    // Reset Zoom Button
    var resetBtn = L.DomUtil.create('button', '', div);
    resetBtn.innerHTML = "Reset Zoom";
    resetBtn.style.width = "100%";
    resetBtn.onclick = function (e) {
      L.DomEvent.stopPropagation(e);
      map.setView([10.669644, 122.948844], 17);
    };

    // Route Button
    var routeBtn = L.DomUtil.create('button', '', div);
    routeBtn.innerHTML = "Route";
    routeBtn.style.width = "100%";
    routeBtn.onclick = function (e) {
      L.DomEvent.stopPropagation(e);

      if (routingControl) {
        alert("Please end the current route first.");
        return;
      }

      if (markers.length !== 2) {
        alert("Please choose a Starting point and a Destination");
        return;
      }

      // Remove marker icons before showing routes
      markers.forEach(m => map.removeLayer(m));

      // Create routing control
      routingControl = L.Routing.control({
        waypoints: [markers[0].getLatLng(), markers[1].getLatLng()],
        showAlternatives: true,
        routeWhileDragging: true,
        altLineOptions: {
          styles: [
            { color: 'black', opacity: 0.15, weight: 9 },
            { color: 'white', opacity: 0.8, weight: 6 },
            { color: 'blue', opacity: 0.5, weight: 2 }
          ]
        }
      }).addTo(map);

      // Create END button
      endBtn = L.DomUtil.create('button', '', div);
      endBtn.innerHTML = "End Route";
      endBtn.style.width = "100%";
      endBtn.onclick = function (e) {
        L.DomEvent.stopPropagation(e);
        routingControl.setWaypoints([]);
        map.removeControl(routingControl);
        routingControl = null;
        routesList = [];
        markers = [];
        switchBtn.remove();
        endBtn.remove();
      };

      // Create SWITCH button
      switchBtn = L.DomUtil.create('button', '', div);
      switchBtn.innerHTML = "Switch Route";
      switchBtn.style.width = "100%";
      switchBtn.disabled = true;
      switchBtn.onclick = function (e) {
        if (!routesList || routesList.length <= 1) return;
        currentAlt = (currentAlt + 1) % routesList.length;
        console.log("Switching to route", currentAlt);

        // Prefer _selectRoute if available
        if (routingControl._selectRoute) {
          routingControl._selectRoute(routesList[currentAlt]);
        } else if (routingControl._selectAlt && routingControl._routes?.length) {
          routingControl._selectAlt(currentAlt);
        }
      };

      // Wait until routes are found
      routingControl.on('routesfound', function(e) {
        const routes = e.routes;
        console.log(`Found ${routes.length} routes`);
        
        // Enable button only if more than 1 route exists
        switchBtn.disabled = routes.length <= 1;
        if (!routingControl._routes || routingControl._routes.length === 0) return;

        switchBtn.onclick = function() {
            if (routes.length <= 1) return;

            currentAlt = (currentAlt + 1) % routes.length;
            const newRoute = routes[currentAlt];

            // Replace displayed route manually
            routingControl.setAlternatives(routes); // keep alternatives
            routingControl._routeSelected(newRoute.getLatLng()); // show one route visually
        };
      });

      // Detect when route is cleared/ended manually
      routingControl.on('waypointschanged', function (e) {
        const activeWaypoints = e.waypoints.filter(w => w.latLng);
        if (activeWaypoints.length === 0) {
          console.log("🗑️ Route removed — hiding buttons");
          switchBtn?.remove();
          endBtn?.remove();
        }
      });
    };

    return div;
  };

  customControl.addTo(map);

  // Map click: place markers
  map.on("click", function (e) {
    if ($(e.originalEvent.target).closest(".leaflet-control").length > 0) return;

    var lat = e.latlng.lat.toFixed(6);
    var lng = e.latlng.lng.toFixed(6);

    if (markers.length === 2) {
      map.removeLayer(markers[0]);
      markers = markers.slice(1);
    }

    var marker = L.marker([lat, lng], { draggable: true }).addTo(map);
    markers.push(marker);
  });


  $("#submit").click(()=>{
    const pickUp = $("#pickUp").val()
    const destination = $("#delivery").val()
    const description = $("#description").val()
    const date = $("#date").val()
    const pickUpLat = markers[0].getLatLng().lat
    const pickUpLng = markers[0].getLatLng().lng
    const destinationLat = markers[1].getLatLng().lat
    const destinationLng = markers[1].getLatLng().lng


    $.ajax({
      url: "../../database/book.php",
      method: "POST",
      data:{
        pickUp,
        description,
        destination,
        destinationLat,
        destinationLng,
        pickUpLat,
        pickUpLng,
        date
      },
      success: (response)=>{
      const res = JSON.parse(response)
      if(res.status === "success"){
        alert(res.message)
      }
      else{
        console.log(response.error);
        alert(res.message)
      }
      },
      error: (response)=>{
        
        
        alert("Error connecting to server");
      }

    })
  })
});
