# Sign Language Translator

A real-time application that recognizes sign language hand gestures through a webcam and converts them into text. The goal of this project is to make everyday communication easier between deaf or hard-of-hearing people and those who do not know sign language.

## Overview

The application captures live video, detects the position of the hand, and classifies each gesture as a letter of the sign language alphabet. Recognized letters are combined into words and displayed on screen as the user signs.

## Features

- Real-time hand detection and tracking
- Recognition of sign language alphabet letters
- Letter-by-letter construction of words and sentences
- Lightweight and runs on a standard laptop webcam

## Technologies

- Python
- OpenCV for video capture and image processing
- MediaPipe for hand landmark detection
- TensorFlow for gesture classification

## Installation

Clone the repository and install the required dependencies:

```bash
git clone https://github.com/amarshehu/sign-language-translator.git
cd sign-language-translator
pip install -r requirements.txt
```

## Usage

Run the application with:

```bash
python main.py
```

Position your hand clearly in front of the camera. The recognized letter will appear on screen in real time.

## Future Improvements

- Recognition of complete words and common phrases
- Text-to-speech output
- Support for Albanian Sign Language
- Improved accuracy in low-light conditions

## Author

Amar Shehu
GitHub: [amarshehu](https://github.com/amarshehu)

## License

This project is licensed under the MIT License.