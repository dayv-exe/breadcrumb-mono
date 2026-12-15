package handlers

import (
	"backend/models"
	"context"

	"github.com/aws/aws-lambda-go/events"
)

// deletes an unverified user from cognito when the user cancels verification process on the frontend

func handleAbortSignup(ctx context.Context, req events.APIGatewayV2HTTPRequest) (events.APIGatewayV2HTTPResponse, error) {
	// invalid username(sub, uuid)
	// userId := req.PathParameters["id"]
	// if userId == "" {
	// 	return models.InvalidRequestErrorResponse(""), nil
	// }

	// err := helpers.NewCognitoHelper(ctx).DeleteFromCognito(userId, true)

	// if err != nil {
	// 	return models.ServerSideErrorResponse("An error occurred while trying to remove your account.", err), nil
	// }

	return models.SuccessfulRequestResponse("successfully cancelled signup.", false), nil
}
