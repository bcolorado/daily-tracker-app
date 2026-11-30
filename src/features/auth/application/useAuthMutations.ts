import { useMutation } from '@tanstack/react-query'
import { authRepository } from '../data/authRepository'

export function useSignIn() {
  return useMutation({ mutationFn: authRepository.signIn })
}

export function useSignUp() {
  return useMutation({ mutationFn: authRepository.signUp })
}

export function useSignOut() {
  return useMutation({ mutationFn: authRepository.signOut })
}
