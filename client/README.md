# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Ward and bed workflow

Open **Wards & Beds** while signed in to create wards with a type, floor/location, and bed count. The ward page shows each bed's availability and links occupied beds to the patient's profile. Empty wards can be deleted; discharge all patients first to enable deletion. On a patient profile, open **Ward & Bed** to admit the patient to an available bed or discharge them and release the bed. A patient and a bed can each have only one active admission at a time.

## Pharmacy billing

Open **Pharmacy** from the Home page, search for a patient, and select prescribed medications to bill. Enter each quantity and INR unit price, generate the invoice, then use **Print / Save as PDF** to print it or save it from the browser's print dialog. A prescription medication can only be billed once; generated invoices keep their item and patient details as a snapshot.

## Doctor assignment and appointments

Direct doctor assignment on a patient profile is reserved for emergency cases. For non-emergency care, use the **Appointments** tab to select a doctor, review the monthly availability calendar, and book an open slot. The default schedule is Monday–Friday, 9 AM–5 PM, in hospital local time with 15-minute slots. Set `HOSPITAL_TIME_ZONE` on the server to override the default `Asia/Kolkata` time zone.

## Application dialogs

Use `src/components/common/AppModal.jsx` for confirmation and alert dialogs instead of native browser dialogs. Confirmation dialogs use `variant="confirm"` with `onConfirm` and `onCancel`; message dialogs use `variant="alert"` with `onClose`.

## Form handling

Use Formik's `useFormik` hook to define `initialValues`, `validationSchema`, and `onSubmit` in each form component, then submit with `<form onSubmit={formik.handleSubmit}>`. Pass each shared field its `value`, `onChange`, `onBlur`, `error`, and `touched` props directly so its state and behavior are visible at the call site. Set `required` to add both native validation and a label asterisk. Use `column={6}` for common Bootstrap grid widths; use `className` only for additional layout classes.

## API and hooks

Keep endpoint paths in `src/api/apiEndpoints.js`, HTTP requests in `src/api` modules, and call those methods through a feature hook in `src/hooks`. API methods return `response.data`; components await the hook methods and keep UI-specific state locally.

## UI translations

Keep visible text and validation messages in `src/translations/en`, organized by feature. Use `useTranslation("<feature>")` in a component and call `t("<key>")`; use camelCase keys without category prefixes, and pass interpolation values as the second argument, for example `t("listCount", { count })`. Add keys to the feature dictionary rather than hardcoding user-facing text in components. Keep API option values unchanged and translate only their displayed labels.

## Snackbar feedback

Use `useSnackbar()` to show translated success messages after completed actions. Feature API failures automatically appear as warning snackbars using the server message or the feature hook's fallback.

```js
// api/userApi.js
import api from "./axios";

export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// hooks/useUsers.js
import { useState } from "react";
import { getUsers } from "../api/userApi";

const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getUsers();
      setUsers(result);
      return result;
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to fetch users");
      throw requestError;
    } finally {
      setLoading(false);
    }
  };

  return { users, loading, error, fetchUsers };
};

// component
import useUsers from "../hooks/useUsers";

const UsersPage = () => {
  const { users, loading, error, fetchUsers } = useUsers();

  const handleFetchUsers = async () => {
    try {
      await fetchUsers();
    } catch {
      // The hook exposes the request error for the UI.
    }
  };

  return (
    <div>
      <button onClick={handleFetchUsers} disabled={loading}>
        {loading ? "Loading..." : "Get users"}
      </button>
      {error && <p role="alert">{error}</p>}
      {users.map((user) => <p key={user.id}>{user.name}</p>)}
    </div>
  );
};

export default UsersPage;
```

In forms, await the hook method from Formik's `onSubmit`; keep request errors visible in the UI and rethrow them from hooks so callers can handle failures.
