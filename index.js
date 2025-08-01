// Load environment variables from .env file
require('dotenv').config();

// Import necessary modules
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// --- Basic Setup ---
const app = express();
// Use the PORT from .env file, or default to 3000
const port = process.env.PORT || 3000;

// Create an 'uploads' directory if it doesn't exist
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}


// --- Middleware ---

// For parsing application/json - still useful for other potential routes
app.use(express.json());

// For parsing application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

// --- Multer Configuration for File Uploads ---

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Specify the directory to save files
  },
  filename: (req, file, cb) => {
    // Create a unique filename to avoid overwriting files
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});

// Create the multer instance with the storage configuration
const upload = multer({ storage: storage });


// --- API Routes ---

// 1. A simple welcome route
app.get('/', (req, res) => {
  res.send('Welcome to the JSON and File Upload API!');
});

// 2. Route for handling JSON data AND a file upload together
// The 'upload.single('myFile')' middleware processes a file upload from a field named 'myFile'.
// It populates req.file with file info and req.body with other form fields.
// Test with: curl -X POST -F "myFile=@/path/to/your/file.txt" -F "jsonData={\"name\":\"John Doe\", \"age\":30}" http://localhost:3000/api/json
app.post('/api/json', upload.single('myFile'), (req, res) => {
  console.log('Received text field data:');
  console.log(req.body); // Contains text fields
  
  // The JSON data will likely be sent as a string in a form field.
  // We need to parse it.
  let jsonData = {};
  if (req.body.jsonData) {
    try {
      jsonData = JSON.parse(req.body.jsonData);
      console.log('Parsed JSON data:');
      console.log(jsonData);
    } catch (error) {
      return res.status(400).json({ message: "Invalid JSON data provided." });
    }
  }

  if (req.file) {
    console.log('Received file:');
    console.log(req.file);
  }

  // You can now process the JSON data and the file
  
  res.status(200).json({
    message: 'Data and file received successfully!',
    data: jsonData,
    file: req.file ? {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size
    } : 'No file was uploaded.'
  });
});


// --- Start the Server ---
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
