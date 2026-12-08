import { Button } from "@heroui/react";
import { timeAgo } from "../utils";
import Profile from "./Profile";
import { ArrowUturnCwRight, ThumbsUp, ThumbsUpFill } from "@gravity-ui/icons";
import CommentInput from "./Modals/Inputs/CommentInput";


const CommentItem = ({
  comment,
  user,
  postId,
  replyingTo,
  setReplyingTo,
  handleLike,
}) => {
  const isLiked = comment.likedBy?.some(
    (id) => id.toString() === user?._id?.toString(),
  );

  const effectivePostId = comment.post?._id || postId;

  return (
    <div className="flex flex-col gap-2 mt-3">
      {/* Header: profile + nombre + fecha */}

      <div className="flex flex-col gap-4">
        <div className="flex gap-3 items-center">
          <Profile
            user={comment?.user}
            src={comment?.user?.avatar}
            isOpen={false}
            className="cursor-pointer bg-blue-400 text-white"
          />
          <span className="text-lg">{comment?.user?.name}</span>
          <span className="text-xl text-green-400">•</span>
          <span className="text-lg text-gray-500">
            {timeAgo(comment?.createdAt)}
          </span>
        </div>

        {/* Comment */}
        <p className="text-justify mt-3 text-lg dark:text-gray-300">
          {comment?.message}
        </p>

        {/* Likes + Reply */}
        <div className="flex justify-between items-center text-gray-400">
          <div className="flex gap-4 items-center">
            <Button variant="ghost" onPress={() => handleLike(comment._id)}>
              {isLiked ? (
                <>
                  <ThumbsUpFill className="size-6 text-blue-400 dark:text-blue-500" />
                  <span className="text-blue-400 dark:text-blue-500">
                    Liked
                  </span>
                </>
              ) : (
                <>
                  <ThumbsUp className="size-6 text-gray-400" />
                  <span className="text-gray-400">Like</span>
                </>
              )}
            </Button>
            <span>{comment?.likedBy?.length || 0} likes</span>
            <Button
              variant="ghost"
              onPress={() =>
                setReplyingTo(replyingTo === comment._id ? null : comment._id)
              }
              className="text-gray-400"
            >
              <ArrowUturnCwRight />
              <span>Reply</span>
            </Button>
          </div>
        </div>

        {/* Input de respuesta, debajo de la fila, no dentro de ella */}
        {replyingTo === comment._id && (
          <CommentInput
            postId={effectivePostId}
            parentId={comment._id}
            onSubmitted={() => setReplyingTo(null)}
          />
        )}

        {/* Replies: el mismo componente, llamándose a sí mismo */}
        {comment.replies?.length > 0 && (
          <div className="ml-4 sm:ml-6 mt-2 flex flex-col gap-3 border-l-2 border-gray-500 dark:border-gray-700 pl-4">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply._id}
                comment={reply}
                user={user}
                postId={effectivePostId}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
                handleLike={handleLike}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentItem;
