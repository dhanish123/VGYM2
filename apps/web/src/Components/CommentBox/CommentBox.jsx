import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { reviewsApi } from "../../api/reviewsApi";
import "./CommentBox.scss";

const CommentBox = ({ id }) => {
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    reviewsApi
      .listByService(id)
      .then((items) => {
        if (active) setComments(items);
      })
      .catch(() => {
        if (active) setComments([]);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmitComment = async (event) => {
    event.preventDefault();
    const text = comment.trim();
    if (!text) return;

    try {
      if (editingId) {
        const updated = await reviewsApi.update(editingId, { comment: text });
        setComments((prev) =>
          prev.map((c) => (c.id === editingId ? updated : c))
        );
        setEditingId(null);
        toast.success("Review updated");
      } else {
        const created = await reviewsApi.create(id, { rating: 5, comment: text });
        setComments((prev) => [created, ...prev]);
        toast.success("Review submitted");
      }
      setComment("");
    } catch (err) {
      toast.error(err?.message || "Failed to save review");
    }
  };

  const handleEditComment = (commentId) => {
    const commentToEdit = comments.find((c) => c.id === commentId);
    if (commentToEdit) {
      setComment(commentToEdit.comment);
      setEditingId(commentId);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await reviewsApi.remove(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      if (editingId === commentId) {
        setEditingId(null);
        setComment("");
      }
      toast.success("Review deleted");
    } catch (err) {
      toast.error(err?.message || "Failed to delete review");
    }
  };

  return (
    <div className="comment-box">
      <h2>Product Review</h2>

      <form onSubmit={handleSubmitComment}>
        <div className="textareaclass">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your review here..."
            required
          />
        </div>
        <div className="submitclass">
          <button type="submit">
            {editingId ? "Update Review" : "Submit Review"}
          </button>
        </div>
      </form>

      <div className="comment-listclass">
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id}>
              <span>
                <strong>{c.authorName}: </strong>
                {c.comment}
              </span>
              <button onClick={() => handleEditComment(c.id)}>Edit</button>
              <button onClick={() => handleDeleteComment(c.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CommentBox;
