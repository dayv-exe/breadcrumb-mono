package handlers

import (
	"backend/helpers"
	"backend/models"
	"context"

	"github.com/aws/aws-lambda-go/events"
)

// deletes an unverified user from cognito when the user cancels verification process on the frontend

func handleAbortSignup(ctx context.Context, req events.APIGatewayV2HTTPRequest) (events.APIGatewayV2HTTPResponse, error) {
	// invalid username(sub, uuid)
	userId := req.PathParameters["id"]
	if userId == "" {
		return models.InvalidRequestErrorResponse(""), nil
	}

	// check that user doesnt exists in db
	dbUser, err := helpers.NewUserHelper(ctx).FindById(userId)
	if err != nil {
		return models.ServerSideErrorResponse("Failed to check if account is safe to delete!", err), nil
	}
	if dbUser != nil {
		return models.ForbiddenErrorResponse("Cannot abort signup for an already signed up account!"), nil
	}

	err = helpers.NewCognitoHelper(ctx).SafeDeleteUnconfirmedAccount(userId)

	return models.SuccessfulRequestResponse("successfully cancelled signup.", false), nil
}
