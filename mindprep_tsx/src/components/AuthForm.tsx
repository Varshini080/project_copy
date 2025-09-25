import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

interface AuthFormProps {
  type: "signin" | "signup";
  onSubmit: (values: { email: string; username?: string; password: string }) => void;
}

const AuthForm = ({ type, onSubmit }: AuthFormProps) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {type === "signup" ? "Create Account" : "Sign In"}
        </h2>

        <Formik
          initialValues={{ email: "", username: "", password: "" }}
          validationSchema={Yup.object({
            email: Yup.string().email("Invalid email").required("Required"),
            username:
              type === "signup"
                ? Yup.string().min(3).max(20).required("Required")
                : Yup.string(),
            password: Yup.string().min(3).max(20).required("Required"),
          })}
          onSubmit={onSubmit}
        >
          <Form className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Email</label>
              <Field
                name="email"
                type="email"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <ErrorMessage
                name="email"
                component="div"
                className="text-red-500 text-sm"
              />
            </div>

            {type === "signup" && (
              <div>
                <label className="block text-sm font-medium">Username</label>
                <Field
                  name="username"
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <ErrorMessage
                  name="username"
                  component="div"
                  className="text-red-500 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium">Password</label>
              <Field
                name="password"
                type="password"
                className="w-full px-3 py-2 border rounded-lg"
              />
              <ErrorMessage
                name="password"
                component="div"
                className="text-red-500 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {type === "signup" ? "Sign Up" : "Sign In"}
            </button>
          </Form>
        </Formik>
      </div>
    </div>
  );
};

export default AuthForm;
