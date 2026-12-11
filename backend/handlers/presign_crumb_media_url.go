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

	s3Helper := helpers.NewS3Helper(ctx)

	if !slices.Contains(constants.ALLOWED_UPLOADABLE_PART, body.File.Part) {
		return models.InvalidRequestErrorResponse("Invalid part!"), nil
	}

	// get the key
	isThumbnail := false
	if body.File.Part == constants.UPLOADABLE_PART_THUMBNAIL {
		isThumbnail = true
	}

	key, err := utils.GenerateMediaKey(userid, nonCompositeCrumbId, body.File.Uri, isThumbnail)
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

	res := models.PresignResponse{
		ValidFile: models.PresignedMedia{
			LocalUri:    body.File.Uri,
			ContentType: key.ContentType,
			StorageKey:  key.Key,
			UploadUrl:   presignedMediaUploads.URL,
			Fields:      presignedMediaUploads.Values,
			Part:        body.File.Part,
		},
	}

	return models.SuccessfulGetRequestResponse(res, nil), nil
}
