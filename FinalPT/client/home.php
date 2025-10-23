<?php
session_start();

if (!isset($_SESSION['authenticated']) || $_SESSION['authenticated'] !== true) {
    header("Location: ../pages/login.html");
    exit();
}

if ($_SESSION['role'] !== 'user') {
    header("Location: ../admin/admin.php"); 
    exit();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Client Page</title>
</head>
<body>
    <a href="../pages/userPages/index.html">Book</a>
  <h1>Welcome Client, <?php echo htmlspecialchars($_SESSION['username']); ?>!</h1>
</body>
</html>
