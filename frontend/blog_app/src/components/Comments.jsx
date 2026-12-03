import { Accordion, Button } from "@heroui/react";
import { timeAgo } from "../utils";
import Profile from "./Profile";
import {
  ArrowUturnCwRight,
  ChevronDown,
  ThumbsUp,
  ThumbsUpFill,
} from "@gravity-ui/icons";
import { useCommentStore } from "../store/useCommentStore";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useState } from "react";

const Comments = ({ comments, user }) => {
  const { likeComment } = useCommentStore();
  const { token } = useAuthStore();
  const [liking, setLiking] = useState(false);
  const navigate = useNavigate();

  const handleLike = async (commentId) => {
    if (!token) return navigate("/login");
    if (liking) return;
    setLiking(true);
    try {
      await likeComment(commentId);
    } catch (error) {
      console.error(error);
    } finally {
      setLiking(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Accordion hideSeparator className="w-full">
        <Accordion.Item>
          <Accordion.Heading>
            <Accordion.Trigger className="flex items-center hover:bg-transparent">
              <div className="flex text-xl gap-2 shrink-0 text-muted">
                <span>
                  Comments
                </span>
                ({comments.length})
              </div>
              <Accordion.Indicator>
                <ChevronDown />
              </Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body className="my-2">
              {comments?.map((c) => {
                const isLiked = c.likedBy?.some(
                  (id) => id.toString() === user?._id?.toString(),
                );
                return (
                  <div key={c._id} className="flex flex-col gap-2 mt-3">
                    {/* Header: profile + nombre + fecha */}
                    <div className="flex gap-3 items-center">
                      <Profile
                        user={c?.user}
                        src={c?.user?.avatar}
                        isOpen={false}
                        className="cursor-pointer bg-blue-400 text-white"
                      />
                      <span className="text-lg">{c?.user?.name}</span>
                      <span className="text-xl text-green-400">•</span>
                      <span className="text-lg text-gray-500">
                        {timeAgo(c?.createdAt)}
                      </span>
                    </div>

                    {/* Comment */}
                    <p className="text-justify mt-3 text-lg dark:text-gray-300">
                      {c?.message}
                    </p>

                    {/* Likes + Reply */}
                    <div className="flex justify-between items-center text-gray-400">
                      <div className="flex gap-4 items-center">
                        <span>{c?.likedBy?.length || 0} likes</span>
                        <div className="flex gap-1 items-center">
                          <Button variant="ghost" className="text-gray-400">
                            <ArrowUturnCwRight />
                            <span>Reply</span>
                          </Button>
                        </div>
                      </div>

                      <Button variant="ghost" onPress={() => handleLike(c._id)}>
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
                    </div>

                    {/* Replies */}
                    {c.replies?.length > 0 && (
                      <div className="ml-12 mt-2 flex flex-col gap-3 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
                        {c.replies?.map((reply) => (
                          <div key={reply._id} className="flex flex-col gap-1">
                            <div className="flex gap-2 items-center">
                              <Profile
                                user={reply.user}
                                src={reply?.user?.avatar}
                                isOpen={false}
                                className="cursor-pointer bg-purple-400 text-white"
                              />
                              <span className="font-medium text-sm">
                                {reply?.user?.name}
                              </span>
                              <span className="text-xs text-gray-500">
                                {timeAgo(reply.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                              {reply.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </Accordion.Body>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default Comments;
