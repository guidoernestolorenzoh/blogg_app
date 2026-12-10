import { ArrowUp } from "@gravity-ui/icons";
import {
  Button,
  InputGroup,
  Spinner,
  TextField,
  toast,
  Tooltip,
} from "@heroui/react";
import { useState } from "react";
import { useCommentStore } from "../../../store/useCommentStore";
import { useAuthStore } from "../../../store/useAuthStore";
import { useNavigate } from "react-router-dom";

const CommentInput = ({ postId, parentId, onSubmitted, commentId, initialMessage }) => {
  const isEditing = Boolean(commentId);
  const { createComment, updateComment } = useCommentStore();
  const [message, setMessage] = useState(initialMessage || "");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!postId || !message.trim()) return;
    const token = useAuthStore.getState().token;
    if (!token) {
      toast.danger("Necesitas iniciar sesión para comentar");
      navigate("/login");
      return;
    }

    try {
      if (isEditing) {
        const promise = updateComment(commentId, {message});
        toast.promise(promise, {
          loading: "Updating comment...",
          success: "Comment updated successfully",
          error: (err) => err.message,
        });
        await promise;
        setMessage("");
        onSubmitted?.();
      } else {
        const promise = createComment(postId, message, parentId);
        toast.promise(promise, {
          loading: "Creating comment...",
          success: "Comment created successfully",
          error: (err) => err.message,
        });
        await promise;
        setMessage("");
        onSubmitted?.();      
    } 
  } catch (error) {
    console.error(error);
  } 
}

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        fullWidth
        aria-label="Comment input"
        className="rounded-3xl cursor-pointer shadow-md flex w-sm flex-col sm:w-full my-6"
        name="comment"
      >
        <InputGroup
          fullWidth
          className="flex flex-col w-full border outline-0 bg-white px-4 text-sm text-gray-700 gap-2 focus-within:outline-none focus-within:ring-0 focus-within:border-transparent data-[focus-within=true]:outline-none data-[focus-within=true]:ring-0 data-[focus-within=true]:border-transparent rounded-3xl py-2 placeholder:text-gray-400 dark:bg-zinc-900 dark:text-gray-200 dark:outline-0"
        >
          <InputGroup.TextArea
            className="w-full resize-none text-lg px-5 py-2"
            placeholder={
              parentId ? "Escribe tu respuesta..." : "Deja tu comentario..."
            }
            rows={1}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <InputGroup.Suffix className="flex w-full items-center gap-1.5 px-3 py-0">
            <div className="ms-auto flex items-center gap-1.5">
              <Tooltip delay={0}>
                <Button
                  type="submit"
                  isIconOnly
                  aria-label="Send"
                  isDisabled={!message.trim()}
                >
                  {({ isPending }) =>
                    isPending ? (
                      <Spinner color="current" size="sm" />
                    ) : (
                      <ArrowUp />
                    )
                  }
                </Button>
                <Tooltip.Content className="flex items-center gap-1">
                  <p className="text-xs">Send</p>
                </Tooltip.Content>
              </Tooltip>
            </div>
          </InputGroup.Suffix>
        </InputGroup>
      </TextField>
    </form>
  );
}

export default CommentInput;
