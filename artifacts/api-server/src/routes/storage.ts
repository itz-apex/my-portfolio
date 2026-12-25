import { Readable } from "stream";
import express, { Router, type IRouter, type Request, type Response } from "express";
import { adminOnly } from "../middlewares/adminOnly";
import {
  getManagedMediaType,
  getMediaUploadPolicy,
  hasExpectedMediaSignature,
  MAX_VIDEO_UPLOAD_BYTES,
  MEDIA_UPLOAD_DIRECTORY,
  saveUploadedMedia,
  type SupportedMediaType,
} from "../lib/localMedia";
import {
  ObjectNotFoundError,
  ObjectStorageService,
} from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();
router.post(
  "/storage/uploads",
  adminOnly,
  express.raw({ type: "application/octet-stream", limit: `${MAX_VIDEO_UPLOAD_BYTES / (1024 * 1024)}mb` }),
  async (req: Request, res: Response) => {
    const contentType = typeof req.query.contentType === "string" ? req.query.contentType : "";
    const mediaKind = typeof req.query.mediaKind === "string" ? req.query.mediaKind : "";
    const policy = getMediaUploadPolicy(contentType);
    if (!policy || !["image", "gallery"].includes(mediaKind)) {
      res.status(400).json({ error: "Choose a supported image or video file." });
      return;
    }

    if (contentType.startsWith("video/") && mediaKind !== "gallery") {
      res.status(400).json({ error: "Videos can only be uploaded to project, certificate, or photo media fields." });
      return;
    }

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({ error: "The upload was empty. Choose a file and try again." });
      return;
    }
    if (req.body.length > policy.maxBytes) {
      const maxMb = Math.round(policy.maxBytes / (1024 * 1024));
      res.status(413).json({ error: `This file is too large. The limit is ${maxMb} MB.` });
      return;
    }
    if (!hasExpectedMediaSignature(req.body, contentType as SupportedMediaType)) {
      res.status(400).json({ error: "The file contents do not match the selected media type." });
      return;
    }

    try {
      const url = await saveUploadedMedia(req.body, contentType as SupportedMediaType);
      res.status(201).json({ url });
    } catch (error) {
      req.log.error({ err: error }, "Could not save portfolio media upload");
      res.status(500).json({ error: "Could not save the uploaded file to the project image folder." });
    }
  },
);

router.get("/storage/uploads/:filename", (req: Request, res: Response) => {
  const filename = req.params.filename;
  if (typeof filename !== "string") {
    res.status(404).json({ error: "Media file not found" });
    return;
  }
  const contentType = getManagedMediaType(filename);
  if (!contentType) {
    res.status(404).json({ error: "Media file not found" });
    return;
  }
  res.type(contentType);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.sendFile(filename, { root: MEDIA_UPLOAD_DIRECTORY }, (error) => {
    if (!error || res.headersSent) return;
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      res.status(404).json({ error: "Media file not found" });
      return;
    }
    req.log.error({ err: error }, "Could not serve portfolio media");
    res.status(500).json({ error: "Could not serve the uploaded file." });
  });
});

router.get("/storage/objects/*path", async (req: Request, res: Response) => {
  try {
    const raw = req.params.path;
    const path = Array.isArray(raw) ? raw.join("/") : raw;
    const file = await objectStorageService.getObjectEntityFile(`/objects/${path}`);
    const response = await objectStorageService.downloadObject(file);
    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    if (response.body) {
      Readable.fromWeb(response.body as unknown as import("stream/web").ReadableStream).pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(404).json({ error: "Image not found" });
      return;
    }
    req.log.error({ err: error }, "Could not serve portfolio image");
    res.status(500).json({ error: "Could not serve the image" });
  }
});

export default router;
