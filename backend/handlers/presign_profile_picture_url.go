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

	s3Helper := helpers.NewS3Helper(ctx)

	if !slices.Contains(slices.DeleteFunc(constants.ALLOWED_UPLOADABLE_PART, func(e string) bool {
		return e == constants.UPLOADABLE_PART_FILTERED
	}), body.File.Part) {
		// accept every part except filtered
		return models.InvalidRequestErrorResponse("Cannot use filtered part for profile pictures!"), nil
	}

	isThumbnail := body.File.Part == constants.UPLOADABLE_PART_THUMBNAIL
	// get the key
	profilePicture, err := utils.GenerateProfilePictureKey(userid, body.File.Uri, isThumbnail)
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
	res := models.PresignResponse{
		ValidFile: models.PresignedMedia{
			FileName:    body.File.Uri,
			ContentType: profilePicture.ContentType,
			StorageKey:  profilePicture.Key,
			UploadUrl:   presignedProfilePictureUpload.URL,
			Fields:      presignedProfilePictureUpload.Values,
		},
	}

	return models.SuccessfulGetRequestResponse(res, nil), nil
}
