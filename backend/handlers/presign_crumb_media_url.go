package handlers

import (
	"backend/constants"
	"backend/helpers"
	"backend/models"
	"backend/utils"
	"context"
	"encoding/json"
	"slices"
	"strings"

	"github.com/aws/aws-lambda-go/events"
)

func HandlePresignMediaUrl(ctx context.Context, req events.APIGatewayV2HTTPRequest) (events.APIGatewayV2HTTPResponse, error) {
	userid := utils.GetAuthenticatedUserid()

	var body models.PresignRequest
	if err := json.Unmarshal([]byte(req.Body), &body); err != nil {
		return models.InvalidRequestErrorResponse("Invalid request body"), nil
	}

	nonCompositeCrumbId := body.CrumbNonCompositeId

	if len(strings.TrimSpace(nonCompositeCrumbId)) < 5 {
		return models.InvalidRequestErrorResponse("Invalid non-composite id!"), nil
	}

	if len(body.Files) == 0 {
		return models.InvalidRequestErrorResponse("At least one file is required"), nil
	}

	if len(body.Files) > constants.MAX_UPLOAD_AMOUNT {
		return models.InvalidRequestErrorResponse("Too many files to be uploaded at once!"), nil
	}

	s3Helper := helpers.NewS3Helper(ctx)

	validFiles := make([]models.PresignedMedia, 0)

	for _, file := range body.Files {
		if !slices.Contains(constants.ALLOWED_UPLOADABLE_TYPE, file.Type) || file.Type == constants.UPLOADABLE_TYPE_PROFILE_PICTURE {
			return models.InvalidRequestErrorResponse("Invalid media type!"), nil
		}

		// get the key
		isThumbnail := false
		if file.Type == constants.UPLOADABLE_TYPE_THUMBNAIL {
			isThumbnail = true
		}

		key, err := utils.GenerateMediaKey(userid, nonCompositeCrumbId, file.Uri, isThumbnail)
		if err != nil {
			return models.ServerSideErrorResponse("Failed to generate key for media. ERROR: %v", err), nil
		}

		// sign the url
		presignedMediaUploads, err := s3Helper.PresignUrl(
			helpers.PresignUrlInput{Key: key.Key, ContentType: key.ContentType},
			nil,
		)
		if err != nil {
			return models.ServerSideErrorResponse("Failed to generate upload url for media. ERROR: %v", err), nil
		}

		validFiles = append(validFiles, models.PresignedMedia{
			FileName:    file.Uri,
			ContentType: key.ContentType,
			StorageKey:  key.Key,
			UploadUrl:   presignedMediaUploads.URL,
			Fields:      presignedMediaUploads.Values,
			Type:        file.Type,
		})
	}

	res := models.PresignResponse{
		ValidFiles: validFiles,
	}

	return models.SuccessfulGetRequestResponse(res, nil), nil
}
