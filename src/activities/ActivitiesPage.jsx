import { useState } from "react";
import useQuery from "../api/useQuery";
import useMutation from "../api/useMutation";
import { useAuth } from "../auth/AuthContext";

export default function ActivitiesPage() {
  const { token } = useAuth();
  const [formError, setFormError] = useState(null);

  const { data: activities, loading, error } = useQuery("/activities", "activities");

  const {
    mutate: deleteActivity,
    loading: deleteLoading,
    error: deleteError,
  } = useMutation("DELETE", "/activities", ["activities"]);

  const {
    mutate: addActivity,
    loading: addLoading,
    error: addError,
  } = useMutation("POST", "/activities", ["activities"]);

  const [newActivity, setNewActivity] = useState({ name: "", description: "" });

  const handleAddSubmit = (e) => {
    e.preventDefault();
    setFormError(null);

    if (!newActivity.name.trim()) {
      setFormError("Activity name is required");
      return;
    }

    addActivity(
      { name: newActivity.name, description: newActivity.description },
      {
        onSuccess: () => setNewActivity({ name: "", description: "" }),
        onError: (err) => setFormError(err.message || "Error adding activity"),
      }
    );
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) return;

    deleteActivity(null, {
      resource: `/activities/${id}`,
      onError: (err) => setFormError(err.message || "Error deleting activity"),
    });
  };

  if (loading) return <p>Loading activities...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <section>
      <h1>Activities</h1>

      {activities?.length ? (
        <ul>
          {activities.map((activity) => (
            <li key={activity.id}>
              <strong>{activity.name}</strong>: {activity.description}
              {token && (
                <button
                  onClick={() => handleDelete(activity.id)}
                  disabled={deleteLoading}
                  style={{ marginLeft: "1rem" }}
                >
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p>No activities found.</p>
      )}

      {deleteError && <p style={{ color: "red" }}>Error deleting activity: {deleteError}</p>}

      {token && (
        <>
          <h2>Add New Activity</h2>
          <form onSubmit={handleAddSubmit}>
            <label>
              Name:
              <input
                type="text"
                value={newActivity.name}
                onChange={(e) =>
                  setNewActivity({ ...newActivity, name: e.target.value })
                }
                required
              />
            </label>
            <label>
              Description:
              <input
                type="text"
                value={newActivity.description}
                onChange={(e) =>
                  setNewActivity({ ...newActivity, description: e.target.value })
                }
              />
            </label>
            <button type="submit" disabled={addLoading}>
              Add Activity
            </button>
          </form>
          {formError && <p style={{ color: "red" }}>{formError}</p>}
          {addError && <p style={{ color: "red" }}>Error adding activity: {addError}</p>}
        </>
      )}
    </section>
  );
}
