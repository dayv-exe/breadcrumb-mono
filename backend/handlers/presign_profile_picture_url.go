package handlers

import (
	"backend/constants"
	"backend/helpers"
	"backend/models"
	"backend/utils"
	"context"
	"encoding/json"
	"slices"

	"github.com/aws/aws-lambda-go/events"
	"github.com/aws/aws-sdk-go-v2/aws"
)

func HandlePresignProfilePictureUrl(ctx context.Context, req events.APIGatewayV2HTTPRequest) (events.APIGatewayV2HTTPResponse, error) {
	userid := utils.GetAuthenticatedUserid()

	var body models.PresignRequest
	if err := json.Unmarshal([]byte(req.Body), &body); err != nil {
		return models.InvalidRequestErrorResponse("Invalid request body"), nil
	}

	if len(body.Files) != 2 {
		return models.InvalidRequestErrorResponse("We need one full size image and one thumbnail for a profile picture!"), nil
	}

	s3Helper := helpers.NewS3Helper(ctx)

	validFiles := make([]models.PresignedMedia, 0)
	seenThumbnail := false

	for i, file := range body.Files {
		if !slices.Contains(slices.DeleteFunc(constants.ALLOWED_UPLOADABLE_PART, func(e string) bool {
			return e == constants.UPLOADABLE_PART_FILTERED
		}), file.Part) {
			// accept every part except filtered
			return models.InvalidRequestErrorResponse("Cannot use filtered part for profile pictures!"), nil
		}

		isThumbnail := file.Part == constants.UPLOADABLE_PART_THUMBNAIL
		if isThumbnail {
			if seenThumbnail {
				return models.InvalidRequestErrorResponse("Looks like you are trying to upload more than one thumbnail!"), nil
			}
			seenThumbnail = true
		} else if i == 1 && !seenThumbnail {
			return models.InvalidRequestErrorResponse("Looks like you are trying to upload two full size images and no thumbnail!"), nil
		}

		// get the key
		profilePicture, err := utils.GenerateProfilePictureKey(userid, file.Uri, isThumbnail)
		if err != nil {
			return models.ServerSideErrorResponse("Failed to generate key for profile picture", err), nil
		}

		// sign the url
		maxSize := constants.MAX_PROFILE_PICTURE_SIZE
		if isThumbnail {
			maxSize = constants.MAX_PROFILE_PICTURE_THUMBNAIL_SIZE
		}

		presignedProfilePictureUpload, err := s3Helper.PresignUrl(
			helpers.PresignUrlInput{Key: profilePicture.Key, ContentType: profilePicture.ContentType},
			aws.Int(maxSize),
		)
		if err != nil {
			return models.ServerSideErrorResponse("Failed to generate upload url for profile picture", err), nil
		}

		// create the file to send back to client
		validFiles = append(validFiles, models.PresignedMedia{
			FileName:    file.Uri,
			ContentType: profilePicture.ContentType,
			StorageKey:  profilePicture.Key,
			UploadUrl:   presignedProfilePictureUpload.URL,
			Fields:      presignedProfilePictureUpload.Values,
		})
	}

	res := models.PresignResponse{
		ValidFiles: validFiles,
	}

	return models.SuccessfulGetRequestResponse(res, nil), nil
}
