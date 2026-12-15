# Software-AI (B198c16) Project Application
>Khondamir Mamatov - GH1038054

## Fergana Market Price AI Analyzer

This project is done for the Software & AI module. It specifically covers the AI implementation in the application to help calculate the best prices of products in supermarkets in the city of Fergana. For detailed setup, read the whole README file.

# Application Setup Guide

## 1. Downlaod the requirements.txt
>you can find the text file containing all libraries needed to be downloaded in order to launch the application!

## 2. Create the environment for your backend
### Open your Powershell terminal and do not close it throughout the process!
`python -m venv .venv` to create a `.venv` folder <br>
`source .venv/bin/activate` to activate the `.venv` the environment <br>
`cp .env.example .env` to check if `.venv` is available
`uvicorn app.main:app --reload` to run the backend server

## 3. Start the frontend server
### Open the second Powershelt terminal for your frontend server and do not close it throughout the whole process!
`npm install` to download and install all node package modules
`Copy-Item .env.local.example .env.local` to create the local environment file in notepad
`NEXT_PUBLIC_API_URL=http://localhost:8000/api` copy paste this on notepad, save and close it
`npm run dev` to start the developer server
The website is run at `http://localhost:3000`

> *IF EVERYTHING WAS DONE ACCORDINGLY WITHOUT ERRORS, THE APPLICATION MUST BE AVAILABLE TO INTERACT AND OBSERVE*

### *For manual upload of products and brochures, please login as admin by entering the details below:*
> `Email: admin@fergana.uz` <br>
> `Password: admin123` <br>
> Then open the `http://localhost:3000/admin` to enter the Admin Page.

## Other files
### make sure you have Node.js installed! If not, here is how.
>Open your Windows Powershell and copy paste this on bash:
`winget install Schniz.fnm` - this downloads fnm; <br>
`fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression` <br>
`fnm install --use 26` <br>
`node -v` - to check the node version <br>
`npm -v` - to check the npm version
