import { Accordion } from "@heroui/react";
import {
  ChevronDown
} from "@gravity-ui/icons";
import { useCommentStore } from "../store/useCommentStore";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useState } from "react";
import CommentItem from "./CommentItem";

const Comments = ({ comments, user, postId }) => {
    const { likeComment } = useCommentStore();
    const { token } = useAuthStore();
    const [liking, setLiking] = useState(false);
    const [replyingTo, setReplyingTo] = useState(null);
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
  
    const countAll = (list) =>
      list.reduce(
        (acc, c) => acc + 1 + (c.replies?.length ? countAll(c.replies) : 0),
        0
      );
    return (
      <div className="flex flex-col gap-6">
        <Accordion hideSeparator className="w-full">
          <Accordion.Item>
            <Accordion.Heading>
              <Accordion.Trigger className="flex items-center hover:bg-transparent data-[hovered=true]:bg-transparent">
                <div className="flex text-xl gap-2 shrink-0 text-muted">
                  <span>Comments</span>({countAll(comments)})
                </div>
                <Accordion.Indicator>
                  <ChevronDown />
                </Accordion.Indicator>
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body className="my-2">
                {comments?.map((c) => (
                  <CommentItem
                    key={c._id}
                    comment={c}
                    user={user}
                    postId={postId}
                    replyingTo={replyingTo}
                    setReplyingTo={setReplyingTo}
                    handleLike={handleLike}
                  />
                ))}
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </div>
    );
  };
  
  export default Comments;
