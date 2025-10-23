<?php
session_start(); // ✅ You need this to access $_SESSION['id']

require_once __DIR__ . "/databaseConnector.php";
$conn = getConnection(); 

// ✅ Safely get all POST values
$pickUpAddress = $_POST["pickUp"] ?? null;
$description = $_POST["description"] ?? null;
$destination = $_POST["destination"] ?? null;
$destinationLat = $_POST["destinationLat"] ?? null;
$destinationLng = $_POST["destinationLng"] ?? null;
$pickUpLat = $_POST["pickUpLat"] ?? null;
$pickUpLng = $_POST["pickUpLng"] ?? null;
$date = $_POST["date"] ?? null;

// ✅ Validate session
if (!isset($_SESSION['id'])) {
    echo json_encode([
        "status" => "error",
        "message" => "User not authenticated."
    ]);
    exit();
}

// ✅ Make sure all required fields are present
if (!$pickUpAddress || !$destination || !$date) {
    echo json_encode([
        "status" => "error",
        "message" => "Missing required fields."
    ]);
    exit();
}

// ✅ Fix: You cannot use $date->format unless $date is a DateTime object
$formattedDate = date("Y-m-d", strtotime($date)); 

// ✅ Prepare SQL statement
$stmt = $conn->prepare("
    INSERT INTO location 
    (pickup, destination, description, date, userID, pickuplat, pickuplng, destinationlat, destinationlng) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
");

// ✅ Bind parameters (s = string, i = integer, d = double)
$stmt->bind_param(
    "ssssidddd", 
    $pickUpAddress, 
    $destination, 
    $description, 
    $formattedDate, 
    $_SESSION['id'], 
    $pickUpLat, 
    $pickUpLng, 
    $destinationLat, 
    $destinationLng
);

// ✅ Execute and respond
if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "Location successfully registered."
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Registration failed.",
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
