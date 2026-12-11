# Djida Tech Store – Mobile Application

**Student:** ACHEUK Djida  
**Module:** WAMD  
**Institution:** Higher National School of Advanced Technologies (ENSTA)

## 1. Application Description

Djida Tech Store is a mobile application developed as part of the WAMD practical work. It is the mobile version of my E-Commerce website.

The application allows users to browse technology products, view product details, add products to a shopping cart, and manage their accounts.

It is developed using React Native and Expo. It reuses the same Node.js/Express backend and MongoDB database as the web application.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| JavaScript | Application logic |
| Node.js and npm | Project and dependency management |
| Expo | React Native development and testing |
| React Navigation | Navigation between screens |
| REST API | Communication with the backend |
| Fetch API | Sending HTTP requests |
| MongoDB Atlas | Database |
| Expo SecureStore | Secure storage of authentication information |
| JWT | User authentication |
| Git and GitHub | Version control and project hosting |
| EAS Build | Generating the Android APK |

## 3. API Used

The mobile application uses the existing backend developed for the Djida Tech Store website.

**Backend API:**

https://djida-tech-store-api.onrender.com/api

The application communicates with the backend to retrieve products, register users, authenticate users, and perform protected operations.

Both the website and mobile application use the same backend and MongoDB database. No separate backend or database was created for the mobile application.

## 4. Main Features

### User Features

- **Home:** Displays the welcome section and store information.
- **Login:** Allows users to log in using email/password or Google.
- **Registration:** Allows new users to create an account.
- **Products:** Displays products retrieved dynamically from the API.
- **Product Details:** Displays product information, price, image, and available stock.
- **Shopping Cart:** Allows users to add products, change quantities, and remove products.
- **Account:** Displays user account information.
- **Contact:** Provides contact information.

### Administrator Features

An additional Admin tab is available to administrator accounts.

The administrator can:

- Add products.
- View existing products.
- Edit product information.
- Delete products.

Product information includes name, description, price, category, image URL, and stock quantity.

## 5. Authentication and Security

The application supports email/password authentication and Google authentication.

After successful login, the backend returns a JSON Web Token (JWT). The mobile application stores the token using Expo SecureStore and sends it with requests that require authentication.

The backend also checks the user's role before allowing administrator operations.

Two middleware functions are used:

- `protect`: verifies the JWT and retrieves the user's information from the database.
- `requireAdmin`: checks whether the authenticated user has the administrator role.

Only administrators can create, update, or delete products.

## 6. Project Structure

```text
mobile-app/
│
├── assets/
│
├── components/
│   └── StoreHeader.js
│
├── contexts/
│   └── CartContext.js
│
├── screens/
│   ├── AccountScreen.js
│   ├── AdminScreen.js
│   ├── CartScreen.js
│   ├── ContactScreen.js
│   ├── HomeScreen.js
│   ├── LoginScreen.js
│   ├── ProductDetailsScreen.js
│   ├── ProductsScreen.js
│   └── RegisterScreen.js
│
├── services/
│   ├── api.js
│   └── auth.js
│
├── App.js
├── app.json
├── eas.json
├── index.js
├── package.json
└── README.md
```

## 7. Running the Application

### Requirements

- Node.js and npm.
- An Android smartphone or emulator.
- Internet connection.
- Expo development tools.

### Install Dependencies

Open the mobile application folder and run:

```bash
npm install
```

### Start the Application

For a development build, run:

```bash
npx expo start --dev-client
```

Then open the application using the installed development build.

Expo Go can also be used for compatible development and testing. Some native features and the custom Google authentication redirect require a development or standalone build.

## 8. Android APK Generation

The project uses Expo Application Services (EAS) to generate the Android APK.

The production build command is:

```bash
npx eas-cli build --platform android --profile production
```

After the build is completed, EAS provides a link to download the APK.

The APK can be installed directly on a compatible Android smartphone. Android may request permission to install applications from the source used to open the APK.

## 9. Testing and Verification

The following checks have been performed:

- Expo Doctor: 20/20 checks passed.
- ESLint: no errors or warnings.
- JavaScript syntax checks: passed for the reviewed files.
- Application configuration files: valid JSON.
- Public product retrieval endpoint: tested successfully.
- Unauthenticated product creation: rejected by the backend.
- Administrator product creation: tested successfully.

The application also includes loading indicators and error handling for API requests.

## 10. Limitations

The current application includes product browsing and shopping cart management. However, it does not yet include an online payment system or complete order processing.

Shopping cart data is currently maintained in application state and is not guaranteed to persist after restarting the application.

## 11. GitHub Repository

**Repository:** https://github.com/djiya19/djida-tech-store

The mobile application is located in the `mobile-app` directory.

## 12. Conclusion

Through this project, I worked on developing a mobile application using React Native and Expo. I also practiced connecting a mobile application to a REST API, handling JSON data, implementing authentication, managing navigation, and protecting administrator operations.

The project helped me understand how a mobile application can reuse an existing backend and database developed for a web application.
